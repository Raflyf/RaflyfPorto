//! Rust port of scripts.ferric-lens-kernel.computeLensDisplacementField (scripts/ferric-lens-kernel.js:75).
//! Optimized f64 + Float32Array SDF displacement kernel with fast hardware sqrtsd (overflow-safe fallback)
//! and direct byte-slice Base64 encoding.

use napi::bindgen_prelude::*;
use napi_derive::napi;

const SMOOTH_CIRCLE_CAP: f64 = 0.82;
const B64_TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

#[inline(always)]
fn js_clamp(v: f64, lo: f64, hi: f64) -> f64 {
    if v < lo {
        lo
    } else if v > hi {
        hi
    } else {
        v
    }
}

#[inline(always)]
fn js_min(a: f64, b: f64) -> f64 {
    if a.is_nan() || b.is_nan() {
        f64::NAN
    } else if a < b {
        a
    } else {
        b
    }
}

#[inline(always)]
fn js_max(a: f64, b: f64) -> f64 {
    if a.is_nan() || b.is_nan() {
        f64::NAN
    } else if a > b {
        a
    } else {
        b
    }
}

/// Fast IEEE-754 hypot using single-instruction hardware sqrtsd when safe,
/// falling back to libc hypot only on extreme overflow/underflow magnitudes.
#[inline(always)]
fn fast_hypot(a: f64, b: f64) -> f64 {
    let sq = a * a + b * b;
    if sq > 1e-290 && sq < 1e290 {
        sq.sqrt()
    } else if sq == 0.0 {
        0.0
    } else {
        a.hypot(b)
    }
}

#[inline(always)]
fn js_round_u8(v: f64) -> u8 {
    if v.is_nan() {
        return 0;
    }
    if v.is_infinite() {
        return if v.is_sign_positive() { 255 } else { 0 };
    }
    let r = (v + 0.5).floor();
    if r <= 0.0 {
        0
    } else if r >= 255.0 {
        255
    } else {
        r as u8
    }
}

fn encode_base64_into(bytes: &[u8], out: &mut Vec<u8>) {
    let mut chunks = bytes.chunks_exact(3);
    for chunk in &mut chunks {
        let n = ((chunk[0] as usize) << 16) | ((chunk[1] as usize) << 8) | (chunk[2] as usize);
        out.push(B64_TABLE[(n >> 18) & 63]);
        out.push(B64_TABLE[(n >> 12) & 63]);
        out.push(B64_TABLE[(n >> 6) & 63]);
        out.push(B64_TABLE[n & 63]);
    }
    let rem = chunks.remainder();
    match rem.len() {
        1 => {
            let n = (rem[0] as usize) << 16;
            out.push(B64_TABLE[(n >> 18) & 63]);
            out.push(B64_TABLE[(n >> 12) & 63]);
            out.push(b'=');
            out.push(b'=');
        }
        2 => {
            let n = ((rem[0] as usize) << 16) | ((rem[1] as usize) << 8);
            out.push(B64_TABLE[(n >> 18) & 63]);
            out.push(B64_TABLE[(n >> 12) & 63]);
            out.push(B64_TABLE[(n >> 6) & 63]);
            out.push(b'=');
        }
        _ => {}
    }
}

fn format_js_scale(val: f64) -> String {
    if val.is_nan() {
        return "NaN".to_owned();
    }
    if val.is_infinite() {
        return if val.is_sign_positive() {
            "Infinity".to_owned()
        } else {
            "-Infinity".to_owned()
        };
    }
    let fixed = format!("{val:.2}");
    match fixed.parse::<f64>() {
        Ok(num) => {
            if num == 0.0 {
                "0".to_owned()
            } else {
                num.to_string()
            }
        }
        Err(_) => fixed,
    }
}

#[napi(js_name = "computeLensDisplacementField", catch_unwind)]
pub fn compute_lens_displacement_field(
    width: f64,
    height: f64,
    radius: f64,
    refraction_height: f64,
    refraction_amount: f64,
    dome_x: f64,
    dome_y: f64,
) -> Result<String> {
    let count_f = width * height;
    if count_f.is_infinite() || count_f < 0.0 || count_f > (u32::MAX as f64) {
        return Err(Error::from_reason("Invalid typed array length"));
    }
    let count = if count_f.is_nan() {
        0usize
    } else {
        count_f.trunc() as usize
    };

    let smooth_circle_norm = 1.0 - (1.0 - SMOOTH_CIRCLE_CAP * SMOOTH_CIRCLE_CAP).sqrt();
    let inv_smooth_norm = 1.0 / smooth_circle_norm;
    let hx = width * 0.5;
    let hy = height * 0.5;
    let inv_hx = 1.0 / hx;
    let inv_hy = 1.0 / hy;
    let min_half = js_min(hx, hy);
    let clamped_r = js_min(radius, min_half);
    let grad_r = js_min(clamped_r * 1.25, min_half);
    let box_ratio = js_clamp((min_half - clamped_r) / js_max(min_half * 0.35, 1.0), 0.0, 1.0);
    let inv_min_half = 1.0 / js_max(min_half, 1.0);
    let inv_refrac_h = 1.0 / js_max(refraction_height, 1.0);
    let one_minus_box = 1.0 - box_ratio;

    // Precompute inner-box half-extents & smoothstep diagonal band outside pixel loops
    let sd_ix = hx - clamped_r;
    let sd_iy = hy - clamped_r;
    let gr_ix = hx - grad_r;
    let gr_iy = hy - grad_r;
    let band = js_max(min_half * 0.62, 14.0);
    let two_band = band + band;
    let inv_two_band = if two_band == 0.0 || two_band.is_nan() {
        1.0 / 1e-6
    } else {
        1.0 / two_band
    };

    let mut shifts_x = vec![0.0_f32; count];
    let mut shifts_y = vec![0.0_f32; count];
    let mut max_abs = 1.0_f64;

    let exact_int_grid =
        width.is_finite() && height.is_finite() && width >= 0.0 && height >= 0.0 && width.fract() == 0.0 && height.fract() == 0.0;

    let h_lim = if height > 0.0 && height.is_finite() {
        height.ceil() as usize
    } else {
        0
    };
    let w_lim = if width > 0.0 && width.is_finite() {
        width.ceil() as usize
    } else {
        0
    };

    for y in 0..h_lim {
        let yf = y as f64;
        if !exact_int_grid && !(yf < height) {
            break;
        }
        let cy = yf + 0.5 - hy;
        let abs_cy = cy.abs();
        let ay_norm = cy * inv_hy;
        let sy = if cy >= 0.0 { 1.0 } else { -1.0 };
        let sd_ay = abs_cy - sd_iy;
        let sd_oy = js_max(sd_ay, 0.0);
        let gr_ay = abs_cy - gr_iy;
        let gr_oy_pos = js_max(gr_ay, 0.0) + 1e-4;
        let row_offset = if exact_int_grid { y * w_lim } else { (yf * width) as usize };

        for x in 0..w_lim {
            let xf = x as f64;
            if !exact_int_grid && !(xf < width) {
                break;
            }
            let idx = if exact_int_grid {
                row_offset + x
            } else {
                let raw_idx = (yf * width + xf) as usize;
                if raw_idx >= count {
                    continue;
                }
                raw_idx
            };

            let cx = xf + 0.5 - hx;
            let abs_cx = cx.abs();
            let ax_norm = cx * inv_hx;

            let sd_ax = abs_cx - sd_ix;
            let sd_ox = js_max(sd_ax, 0.0);
            let sd_raw = fast_hypot(sd_ox, sd_oy) - clamped_r + js_min(js_max(sd_ax, sd_ay), 0.0);
            let sd = js_min(sd_raw, 0.0);
            let dist_in = -sd;

            let rad_len = fast_hypot(ax_norm, ay_norm);
            let ellipse_r = js_clamp(rad_len, 0.0, 1.0);
            let u = js_clamp(dist_in * inv_min_half, 0.0, 1.0);
            let edge_t = js_clamp(1.0 - dist_in * inv_refrac_h, 0.0, 1.0);

            let box_factor = box_ratio * (1.0 - edge_t);
            let s = (1.0 - u) * (1.0 - box_factor) + ellipse_r * box_factor;
            let full_surface_curve = (s * 1.5707963).sin();
            let c = js_clamp(edge_t, 0.0, 1.0) * SMOOTH_CIRCLE_CAP;
            let rim_curve = (1.0 - (1.0 - c * c).sqrt()) * inv_smooth_norm;
            let combined_curve = full_surface_curve * 0.78 + rim_curve * 0.22;

            let sx = if cx >= 0.0 { 1.0 } else { -1.0 };
            let gr_ax = abs_cx - gr_ix;
            let (gbx, gby) = if gr_ax >= 0.0 || gr_ay >= 0.0 {
                let ox = js_max(gr_ax, 0.0) + 1e-4;
                let len_raw = fast_hypot(ox, gr_oy_pos);
                let inv_len = if len_raw == 0.0 || len_raw.is_nan() {
                    1.0
                } else {
                    1.0 / len_raw
                };
                (sx * (ox * inv_len), sy * (gr_oy_pos * inv_len))
            } else {
                let t = js_clamp((gr_ax - gr_ay + band) * inv_two_band, 0.0, 1.0);
                let w = t * t * (3.0 - 2.0 * t);
                let gx0 = w + 1e-4;
                let gy0 = 1.0 - w + 1e-4;
                let len_raw = fast_hypot(gx0, gy0);
                let inv_len = if len_raw == 0.0 || len_raw.is_nan() {
                    1.0
                } else {
                    1.0 / len_raw
                };
                (sx * (gx0 * inv_len), sy * (gy0 * inv_len))
            };

            let (rdx, rdy) = if rad_len > 1e-5 {
                let inv_rad = 1.0 / rad_len;
                (ax_norm * inv_rad, ay_norm * inv_rad)
            } else {
                (0.0, 0.0)
            };

            let p_weight = 0.35 * (1.0 - 0.30 * u);
            let pgx0 = gbx + rdx * p_weight;
            let pgy0 = gby + rdy * p_weight;
            let pg_len_raw = fast_hypot(pgx0, pgy0);
            let inv_pg = if pg_len_raw == 0.0 || pg_len_raw.is_nan() {
                1.0
            } else {
                1.0 / pg_len_raw
            };
            let pgx = pgx0 * inv_pg;
            let pgy = pgy0 * inv_pg;

            let b_mix = js_clamp(0.92 * (1.0 - edge_t * 0.55), 0.0, 1.0);
            let one_minus_bmix = 1.0 - b_mix;
            let bgx0 = gbx * one_minus_bmix + rdx * b_mix;
            let bgy0 = gby * one_minus_bmix + rdy * b_mix;
            let bg_len_raw = fast_hypot(bgx0, bgy0);
            let inv_bg = if bg_len_raw == 0.0 || bg_len_raw.is_nan() {
                1.0
            } else {
                1.0 / bg_len_raw
            };
            let bgx = bgx0 * inv_bg;
            let bgy = bgy0 * inv_bg;

            let gx0 = pgx * one_minus_box + bgx * box_ratio;
            let gy0 = pgy * one_minus_box + bgy * box_ratio;
            let g_len_raw = fast_hypot(gx0, gy0);
            let inv_g = if g_len_raw == 0.0 || g_len_raw.is_nan() {
                1.0
            } else {
                1.0 / g_len_raw
            };
            let gx = gx0 * inv_g;
            let gy = gy0 * inv_g;

            let pull_x = cx * dome_x * (0.55 + 0.45 * u);
            let pull_y = cy * dome_y * (0.50 + 0.50 * u);
            let curve_amt = combined_curve * refraction_amount;
            let shift_x = -(pull_x + gx * curve_amt);
            let shift_y = -(pull_y + gy * curve_amt);

            shifts_x[idx] = shift_x as f32;
            shifts_y[idx] = shift_y as f32;
            let abs_x = shift_x.abs();
            let abs_y = shift_y.abs();
            if abs_x > max_abs {
                max_abs = abs_x;
            }
            if abs_y > max_abs {
                max_abs = abs_y;
            }
        }
    }

    let mut rg = Vec::with_capacity(count * 2);
    let inv_max = 127.0 / max_abs;
    for i in 0..count {
        rg.push(js_round_u8(128.0 + (shifts_x[i] as f64) * inv_max));
        rg.push(js_round_u8(128.0 + (shifts_y[i] as f64) * inv_max));
    }

    let scale_str = format_js_scale(max_abs * 2.0);
    let b64_len = (rg.len() + 2) / 3 * 4;
    let mut out_bytes = Vec::with_capacity(scale_str.len() + 1 + b64_len);
    out_bytes.extend_from_slice(scale_str.as_bytes());
    out_bytes.push(b'|');
    encode_base64_into(&rg, &mut out_bytes);
    // SAFETY: scale_str and Base64 alphabet are pure ASCII.
    let out = unsafe { String::from_utf8_unchecked(out_bytes) };
    Ok(out)
}
