//! Rust port of api._rag-engine.filterRelevantMemories (api/_rag-engine.js:123).
//! Eliminates Either3 double-validation overhead via single-pass Array/Unknown extraction,
//! reusing stack/heap buffers and skipping phrase/tag checks via token-match bitmask.

use std::collections::HashSet;

use napi::bindgen_prelude::*;
use napi_derive::napi;

#[inline(always)]
fn is_stop_word(w: &str) -> bool {
    matches!(
        w,
        "apa"
            | "apakah"
            | "siapa"
            | "bagaimana"
            | "gimana"
            | "kenapa"
            | "mengapa"
            | "kapan"
            | "dimana"
            | "yang"
            | "dan"
            | "di"
            | "ke"
            | "dari"
            | "pada"
            | "untuk"
            | "dengan"
            | "adalah"
            | "yaitu"
            | "ini"
            | "itu"
            | "saya"
            | "kamu"
            | "anda"
            | "kita"
            | "mereka"
            | "bisa"
            | "tolong"
            | "coba"
            | "buat"
            | "bikin"
            | "halo"
            | "hai"
            | "tes"
            | "test"
            | "ada"
            | "tidak"
            | "nggak"
            | "gak"
            | "mau"
            | "dong"
            | "sih"
            | "kah"
            | "model"
            | "ai"
            | "assistant"
            | "terbaru"
            | "info"
            | "tentang"
            | "soal"
            | "seperti"
            | "kayak"
            | "akan"
            | "tau"
            | "tahu"
            | "kasih"
            | "beri"
            | "mohon"
            | "punya"
            | "dapat"
            | "the"
            | "is"
            | "at"
            | "which"
            | "on"
            | "in"
            | "a"
            | "an"
            | "to"
            | "for"
            | "of"
            | "and"
            | "or"
            | "by"
    )
}

#[inline(always)]
fn is_high_specificity(w: &str) -> bool {
    matches!(
        w,
        "cnb"
            | "xgboost"
            | "sbert"
            | "shingling"
            | "mediapipe"
            | "mtcna"
            | "bnsp"
            | "cisco"
            | "pcap"
            | "plagiarism"
            | "plagiarisme"
            | "covariate"
            | "drift"
            | "benchmark"
            | "weights"
            | "confusion"
            | "matrix"
            | "claude"
            | "gemini"
            | "deepseek"
            | "nemotron"
            | "gemma"
            | "openai"
            | "anthropic"
            | "llama"
            | "qwen"
            | "mistral"
            | "flask"
            | "pytorch"
            | "scikit"
            | "supabase"
            | "vercel"
            | "rag"
            | "ragflow"
    )
}

#[inline(always)]
fn is_js_whitespace(c: char) -> bool {
    matches!(
        c,
        '\u{0009}'
            | '\u{000A}'
            | '\u{000B}'
            | '\u{000C}'
            | '\u{000D}'
            | '\u{0020}'
            | '\u{00A0}'
            | '\u{1680}'
            | '\u{2000}'..='\u{200A}'
            | '\u{2028}'
            | '\u{2029}'
            | '\u{202F}'
            | '\u{205F}'
            | '\u{3000}'
            | '\u{FEFF}'
    )
}

#[inline(always)]
fn js_trim(s: &str) -> &str {
    if s.is_ascii() {
        s.trim_matches(|c: char| matches!(c, ' ' | '\t' | '\n' | '\r' | '\x0B' | '\x0C'))
    } else {
        s.trim_matches(is_js_whitespace)
    }
}

#[inline(always)]
fn utf16_len(s: &str) -> usize {
    if s.is_ascii() {
        s.len()
    } else {
        s.encode_utf16().count()
    }
}

#[inline(always)]
fn to_lowercase_into(src: &str, dst: &mut String) -> bool {
    dst.clear();
    if src.is_ascii() {
        dst.reserve(src.len());
        // SAFETY: ASCII lowercase preserves valid UTF-8.
        let buf = unsafe { dst.as_mut_vec() };
        buf.extend(src.as_bytes().iter().map(|&b| b.to_ascii_lowercase()));
        true
    } else {
        dst.reserve(src.len());
        for c in src.chars() {
            for lc in c.to_lowercase() {
                dst.push(lc);
            }
        }
        false
    }
}

fn detect_query_category(low_query: &str) -> &'static str {
    let mut has_ai = false;
    let mut has_se = false;
    let mut has_infra = false;
    let mut has_res = false;

    for word in low_query.split(|c: char| !(c.is_ascii_alphanumeric() || c == '_')) {
        if word.is_empty() {
            continue;
        }
        match word {
            "llm" | "model" | "ai" | "gpt" | "claude" | "gemini" | "deepseek" | "nemotron"
            | "gemma" | "qwen" | "transformer" | "inference" | "prompt" | "rag" | "ragflow" => {
                has_ai = true;
                break;
            }
            "react" | "next" | "vite" | "tailwind" | "javascript" | "typescript" | "python"
            | "flask" | "api" | "serverless" | "docker" | "frontend" | "backend" => {
                has_se = true;
            }
            "gpu" | "cuda" | "rtx" | "server" | "network" | "mikrotik" | "cisco" | "supabase"
            | "database" | "postgres" | "sql" => {
                has_infra = true;
            }
            "skripsi" | "paper" | "jurnal" | "penelitian" | "akurasi" | "f1" | "dataset"
            | "covariate" | "drift" | "shingling" | "sbert" | "cnb" | "xgboost" => {
                has_res = true;
            }
            _ => {}
        }
    }

    if has_ai {
        "ai systems"
    } else if has_se {
        "software engineering"
    } else if has_infra {
        "infrastructure"
    } else if has_res {
        "research & science"
    } else {
        ""
    }
}

fn find_context_tag_lower<'a>(low_mem: &'a str, is_ascii: bool) -> Option<&'a str> {
    let needle = "[context:";
    let mut start = 0usize;
    while let Some(rel) = low_mem[start..].find(needle) {
        let after = start + rel + needle.len();
        let rest = &low_mem[after..];
        let trimmed = if is_ascii {
            rest.trim_start_matches(|c: char| matches!(c, ' ' | '\t' | '\n' | '\r' | '\x0B' | '\x0C'))
        } else {
            rest.trim_start_matches(is_js_whitespace)
        };
        if let Some(close_idx) = trimmed.find(']') {
            if close_idx > 0 {
                return Some(&trimmed[..close_idx]);
            }
            let skipped = rest.len() - trimmed.len();
            if skipped > 0 {
                return Some(&rest[skipped - 1..skipped]);
            }
        }
        start = after;
        if start >= low_mem.len() {
            break;
        }
    }
    None
}

fn js_split_whitespace_set(s: &str) -> HashSet<String> {
    let mut set = HashSet::new();
    let mut cur = String::new();
    let mut in_ws = false;
    let mut chars = s.chars().peekable();
    if let Some(&first) = chars.peek() {
        if is_js_whitespace(first) {
            set.insert(String::new());
            in_ws = true;
        }
    } else {
        set.insert(String::new());
        return set;
    }
    for c in chars {
        if is_js_whitespace(c) {
            if !in_ws {
                set.insert(std::mem::take(&mut cur));
                in_ws = true;
            }
        } else {
            in_ws = false;
            for lc in c.to_lowercase() {
                cur.push(lc);
            }
        }
    }
    if in_ws {
        set.insert(String::new());
    } else {
        set.insert(cur);
    }
    set
}

fn token_jaccard_sets(set1: &HashSet<String>, set2: &HashSet<String>) -> f64 {
    let (small, big) = if set1.len() <= set2.len() {
        (set1, set2)
    } else {
        (set2, set1)
    };
    let mut intersection = 0usize;
    for w in small {
        if big.contains(w) {
            intersection += 1;
        }
    }
    let union = set1.len() + set2.len() - intersection;
    if union == 0 {
        0.0
    } else {
        (intersection as f64) / (union as f64)
    }
}

fn unknown_to_js_string(u: Unknown<'_>) -> String {
    match u.get_type() {
        Ok(ValueType::Null) | Ok(ValueType::Undefined) => String::new(),
        _ => u
            .coerce_to_string()
            .and_then(|s| s.into_utf8())
            .and_then(|u8s| u8s.into_owned())
            .unwrap_or_default(),
    }
}

/// Uses raw napi_get_element + napi_get_value_string_utf8 into a SINGLE reusable Vec<u8> buffer!
/// Eliminates 1,200 per-element Rust String mallocs/frees AND double Either3 validation passes!
#[napi(js_name = "filterRelevantMemories", catch_unwind)]
pub fn filter_relevant_memories(
    env: Env,
    all_memories: Option<Unknown<'_>>,
    user_query: Option<Unknown<'_>>,
    is_special_query: Option<Unknown<'_>>,
) -> Result<Vec<String>> {
    // 1. Check isSpecialQuery truthiness
    if let Some(sq) = is_special_query {
        if let Ok(true) = sq.coerce_to_bool() {
            return Ok(Vec::new());
        }
    }

    // 2. Check userQuery truthiness & convert to String
    let query_str = match user_query {
        None => return Ok(Vec::new()),
        Some(u) => {
            if !u.coerce_to_bool().unwrap_or(false) {
                return Ok(Vec::new());
            }
            let s = unknown_to_js_string(u);
            if s.is_empty() {
                return Ok(Vec::new());
            }
            s
        }
    };

    // 3. Check allMemories is a non-empty Array (single check, zero Vec<String> cloning!)
    let Some(mem_unk) = all_memories else {
        return Ok(Vec::new());
    };
    if !mem_unk.is_array().unwrap_or(false) {
        return Ok(Vec::new());
    }
    let raw_env = env.raw();
    let raw_arr = mem_unk.raw();
    let mut arr_len: u32 = 0;
    let status = unsafe { napi::sys::napi_get_array_length(raw_env, raw_arr, &mut arr_len) };
    if status != napi::sys::Status::napi_ok || arr_len == 0 {
        return Ok(Vec::new());
    }

    // 4. Tokenize query
    let low_query = query_str.to_lowercase();
    let mut raw_tokens: Vec<&str> = Vec::new();
    for tok in low_query.split(|c: char| !(c.is_ascii_alphanumeric() || c == '_')) {
        if tok.len() >= 2 && !is_stop_word(tok) {
            raw_tokens.push(tok);
        }
    }
    if raw_tokens.is_empty() {
        return Ok(Vec::new());
    }

    let token_weights: Vec<(&str, f64)> = raw_tokens
        .iter()
        .map(|&tok| {
            let weight = if is_high_specificity(tok) {
                3.5
            } else if tok.len() >= 6 {
                2.0
            } else if tok.len() >= 4 {
                1.5
            } else {
                1.0
            };
            (tok, weight)
        })
        .collect();

    let use_bitmask = raw_tokens.len() <= 64;
    let mut phrases: Vec<(String, f64, u64)> =
        Vec::with_capacity(raw_tokens.len().saturating_mul(2));
    for i in 0..raw_tokens.len().saturating_sub(1) {
        let mut p2 = String::with_capacity(raw_tokens[i].len() + 1 + raw_tokens[i + 1].len());
        p2.push_str(raw_tokens[i]);
        p2.push(' ');
        p2.push_str(raw_tokens[i + 1]);
        let mask2 = if use_bitmask {
            (1u64 << i) | (1u64 << (i + 1))
        } else {
            0
        };
        phrases.push((p2, 5.0, mask2));
        if i + 2 < raw_tokens.len() {
            let mut p3 = String::with_capacity(
                raw_tokens[i].len() + raw_tokens[i + 1].len() + raw_tokens[i + 2].len() + 2,
            );
            p3.push_str(raw_tokens[i]);
            p3.push(' ');
            p3.push_str(raw_tokens[i + 1]);
            p3.push(' ');
            p3.push_str(raw_tokens[i + 2]);
            let mask3 = if use_bitmask {
                mask2 | (1u64 << (i + 2))
            } else {
                0
            };
            phrases.push((p3, 7.0, mask3));
        }
    }

    let query_category = detect_query_category(&low_query);

    // 5. Stream directly from V8 Array into ONE reusable stack/scratch byte buffer!
    // Only top candidates (score >= 3.0) ever clone a String (usually < 10% of rows).
    let mut elem_buf: Vec<u8> = vec![0u8; 1024];
    let mut low_mem = String::with_capacity(512);
    let mut matched_positions: Vec<usize> = Vec::with_capacity(32);
    let mut candidates: Vec<(u32, f64)> = Vec::with_capacity(64);
    let mut clean_idx = 0usize;

    for orig_idx in 0..arr_len {
        let mut raw_elem: napi::sys::napi_value = std::ptr::null_mut();
        if unsafe { napi::sys::napi_get_element(raw_env, raw_arr, orig_idx, &mut raw_elem) }
            != napi::sys::Status::napi_ok
        {
            continue;
        }
        // Fast path: attempt direct UTF-8 read in 1 NAPI call (avoids 1,200 napi_typeof calls!)
        let mut written: usize = 0;
        let mut str_val = raw_elem;
        let mut st = unsafe {
            napi::sys::napi_get_value_string_utf8(
                raw_env,
                str_val,
                elem_buf.as_mut_ptr() as *mut std::ffi::c_char,
                elem_buf.len(),
                &mut written,
            )
        };
        if st != napi::sys::Status::napi_ok {
            let mut vtype = napi::sys::ValueType::napi_undefined;
            if unsafe { napi::sys::napi_typeof(raw_env, raw_elem, &mut vtype) }
                != napi::sys::Status::napi_ok
                || vtype == napi::sys::ValueType::napi_null
                || vtype == napi::sys::ValueType::napi_undefined
            {
                continue;
            }
            let mut coerced: napi::sys::napi_value = std::ptr::null_mut();
            if unsafe { napi::sys::napi_coerce_to_string(raw_env, raw_elem, &mut coerced) }
                != napi::sys::Status::napi_ok
            {
                continue;
            }
            str_val = coerced;
            st = unsafe {
                napi::sys::napi_get_value_string_utf8(
                    raw_env,
                    str_val,
                    elem_buf.as_mut_ptr() as *mut std::ffi::c_char,
                    elem_buf.len(),
                    &mut written,
                )
            };
            if st != napi::sys::Status::napi_ok {
                continue;
            }
        }
        if written + 1 >= elem_buf.len() {
            let mut full_len: usize = 0;
            let _ = unsafe {
                napi::sys::napi_get_value_string_utf8(
                    raw_env,
                    str_val,
                    std::ptr::null_mut(),
                    0,
                    &mut full_len,
                )
            };
            if full_len + 1 > elem_buf.len() {
                elem_buf.resize(full_len + 1, 0);
            }
            let _ = unsafe {
                napi::sys::napi_get_value_string_utf8(
                    raw_env,
                    str_val,
                    elem_buf.as_mut_ptr() as *mut std::ffi::c_char,
                    elem_buf.len(),
                    &mut written,
                )
            };
        }

        let Ok(mem) = std::str::from_utf8(&elem_buf[..written]) else {
            continue;
        };

        let txt = js_trim(mem);
        if txt.starts_with("Kueri Pengunjung:")
            || txt.starts_with("Query:")
            || txt.contains("[SAVE_MEMORY:")
            || utf16_len(txt) < 15
        {
            continue;
        }
        let idx = clean_idx;
        clean_idx += 1;

        let is_ascii = to_lowercase_into(mem, &mut low_mem);
        let mut score = 0.0_f64;
        let mut matched_mask = 0u64;
        matched_positions.clear();

        for (ti, &(token, weight)) in token_weights.iter().enumerate() {
            if let Some(first_rel) = low_mem.find(token) {
                if use_bitmask {
                    matched_mask |= 1u64 << ti;
                }
                let mut count = 0usize;
                let mut pos = first_rel;
                loop {
                    count += 1;
                    let utf16_pos = if is_ascii {
                        pos
                    } else {
                        low_mem[..pos].encode_utf16().count()
                    };
                    matched_positions.push(utf16_pos);
                    let next_start = pos + token.len();
                    if next_start >= low_mem.len() {
                        break;
                    }
                    match low_mem[next_start..].find(token) {
                        Some(rel) => pos = next_start + rel,
                        None => break,
                    }
                }
                score += weight * (1.0 + (count as f64).ln());
            }
        }

        if score == 0.0 {
            continue;
        }

        for (phrase, bonus, pmask) in &phrases {
            if use_bitmask && (matched_mask & *pmask) != *pmask {
                continue;
            }
            if low_mem.contains(phrase.as_str()) {
                score += *bonus;
            }
        }

        if matched_positions.len() >= 2 {
            matched_positions.sort_unstable();
            let mut min_span = usize::MAX;
            for p in 0..matched_positions.len() - 1 {
                let span = matched_positions[p + 1] - matched_positions[p];
                if span > 0 && span < min_span {
                    min_span = span;
                }
            }
            if min_span < 40 {
                score += 4.0;
            } else if min_span < 80 {
                score += 2.0;
            }
        }

        if let Some(tag_content) = find_context_tag_lower(&low_mem, is_ascii) {
            if !query_category.is_empty() && tag_content.contains(query_category) {
                score += 4.5;
            }
            for (ti, &(token, _)) in token_weights.iter().enumerate() {
                if use_bitmask && (matched_mask & (1u64 << ti)) == 0 {
                    continue;
                }
                if tag_content.contains(token) {
                    score += 2.5;
                }
            }
        }

        score += 2.0 * (-(idx as f64) / 12.0).exp();

        if score >= 3.0 {
            candidates.push((orig_idx, score));
        }
    }

    if candidates.is_empty() {
        return Ok(Vec::new());
    }

    candidates.sort_by(|a, b| b.1.total_cmp(&a.1));

    // Fetch ONLY the top 8 winning strings from V8!
    let pool_len = candidates.len().min(8);
    let mut pool: Vec<(String, f64, HashSet<String>)> = Vec::with_capacity(pool_len);
    for &(orig_idx, score) in &candidates[..pool_len] {
        let mut raw_elem: napi::sys::napi_value = std::ptr::null_mut();
        if unsafe { napi::sys::napi_get_element(raw_env, raw_arr, orig_idx, &mut raw_elem) }
            != napi::sys::Status::napi_ok
        {
            continue;
        }
        let mut full_len: usize = 0;
        let _ = unsafe {
            napi::sys::napi_get_value_string_utf8(
                raw_env,
                raw_elem,
                std::ptr::null_mut(),
                0,
                &mut full_len,
            )
        };
        let mut sbuf = vec![0u8; full_len + 1];
        let mut written: usize = 0;
        let _ = unsafe {
            napi::sys::napi_get_value_string_utf8(
                raw_env,
                raw_elem,
                sbuf.as_mut_ptr() as *mut std::ffi::c_char,
                sbuf.len(),
                &mut written,
            )
        };
        sbuf.truncate(written);
        let mem = String::from_utf8(sbuf).unwrap_or_default();
        let set = js_split_whitespace_set(&mem);
        pool.push((mem, score, set));
    }

    let mut selected: Vec<String> = Vec::with_capacity(3);
    let mut selected_sets: Vec<HashSet<String>> = Vec::with_capacity(3);

    while selected.len() < 3 && !pool.is_empty() {
        if selected.is_empty() {
            let (mem, _, set) = pool.remove(0);
            selected.push(mem);
            selected_sets.push(set);
            continue;
        }

        let mut best_idx = 0usize;
        let mut best_mmr = f64::NEG_INFINITY;

        for (c, (_, cand_score, cand_set)) in pool.iter().enumerate() {
            let mut max_sim = 0.0_f64;
            for sel_set in &selected_sets {
                let sim = token_jaccard_sets(cand_set, sel_set);
                if sim > max_sim {
                    max_sim = sim;
                }
            }
            let mmr = (0.6 * *cand_score) - (0.4 * max_sim * 10.0);
            if mmr > best_mmr {
                best_mmr = mmr;
                best_idx = c;
            }
        }

        let (mem, _, set) = pool.remove(best_idx);
        selected.push(mem);
        selected_sets.push(set);
    }

    Ok(selected)
}
