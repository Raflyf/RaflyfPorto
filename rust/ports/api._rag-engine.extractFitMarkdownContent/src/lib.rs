//! Rust port of api._rag-engine.extractFitMarkdownContent (api/_rag-engine.js:9).
//! Single-pass streaming noise pruner + markdown converter + entity decoder + 4500-unit early exit.

use napi::bindgen_prelude::*;
use napi_derive::napi;

#[inline(always)]
fn is_ascii_word(b: u8) -> bool {
    b.is_ascii_alphanumeric() || b == b'_'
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

fn utf16_slice_prefix(s: &str, max_units: usize) -> &str {
    if s.is_ascii() {
        return &s[..s.len().min(max_units)];
    }
    let mut units = 0usize;
    for (byte_idx, ch) in s.char_indices() {
        let len16 = ch.len_utf16();
        if units + len16 > max_units {
            return &s[..byte_idx];
        }
        units += len16;
    }
    s
}

#[inline(always)]
fn starts_with_ci(hay: &[u8], pos: usize, needle_lower: &[u8]) -> bool {
    if pos + needle_lower.len() > hay.len() {
        return false;
    }
    for i in 0..needle_lower.len() {
        if hay[pos + i].to_ascii_lowercase() != needle_lower[i] {
            return false;
        }
    }
    true
}

#[inline(always)]
fn has_word_boundary_after(hay: &[u8], pos: usize) -> bool {
    pos >= hay.len() || !is_ascii_word(hay[pos])
}

#[inline(always)]
fn find_byte(hay: &[u8], from: usize, needle: u8) -> Option<usize> {
    hay[from..].iter().position(|&b| b == needle).map(|o| from + o)
}

fn find_closing_tag_ci(hay: &[u8], from: usize, close_lower: &[u8]) -> Option<usize> {
    let mut i = from;
    while let Some(lt) = find_byte(hay, i, b'<') {
        if starts_with_ci(hay, lt, close_lower) {
            return Some(lt);
        }
        i = lt + 1;
    }
    None
}

fn contains_ci(hay: &[u8], needle_lower: &[u8]) -> bool {
    if needle_lower.is_empty() || needle_lower.len() > hay.len() {
        return false;
    }
    let first = needle_lower[0];
    let end = hay.len() - needle_lower.len() + 1;
    for i in 0..end {
        if hay[i].to_ascii_lowercase() == first && starts_with_ci(hay, i, needle_lower) {
            return true;
        }
    }
    false
}

fn attrs_match_keywords(attrs: &[u8], keywords: &[&[u8]]) -> bool {
    let mut i = 0usize;
    while i < attrs.len() {
        let matched_attr = if starts_with_ci(attrs, i, b"id=") {
            Some(3)
        } else if starts_with_ci(attrs, i, b"class=") {
            Some(6)
        } else {
            None
        };
        if let Some(attr_len) = matched_attr {
            let qpos = i + attr_len;
            if qpos < attrs.len() && (attrs[qpos] == b'"' || attrs[qpos] == b'\'') {
                let val_start = qpos + 1;
                let mut val_end = val_start;
                while val_end < attrs.len() && attrs[val_end] != b'"' && attrs[val_end] != b'\'' {
                    val_end += 1;
                }
                if val_end < attrs.len() {
                    let val = &attrs[val_start..val_end];
                    for kw in keywords {
                        if contains_ci(val, kw) {
                            return true;
                        }
                    }
                }
            }
        }
        i += 1;
    }
    false
}

fn find_semantic_container<'a>(
    html: &'a str,
    tag: &[u8],
    close_tag: &[u8],
    keywords: Option<&[&[u8]]>,
) -> Option<&'a str> {
    let bytes = html.as_bytes();
    let mut i = 0usize;
    while let Some(lt) = find_byte(bytes, i, b'<') {
        let name_start = lt + 1;
        if starts_with_ci(bytes, name_start, tag)
            && has_word_boundary_after(bytes, name_start + tag.len())
        {
            if let Some(gt) = find_byte(bytes, name_start + tag.len(), b'>') {
                let attrs = &bytes[name_start + tag.len()..gt];
                let ok = match keywords {
                    Some(kws) => attrs_match_keywords(attrs, kws),
                    None => true,
                };
                if ok {
                    let inner_start = gt + 1;
                    if let Some(close_pos) = find_closing_tag_ci(bytes, inner_start, close_tag) {
                        return Some(&html[inner_start..close_pos]);
                    }
                }
            }
        }
        i = lt + 1;
    }
    None
}

fn strip_all_tags_into(src: &str, dst: &mut String) {
    dst.clear();
    let bytes = src.as_bytes();
    let mut cursor = 0usize;
    let mut scan = 0usize;
    while let Some(lt) = find_byte(bytes, scan, b'<') {
        if let Some(gt) = find_byte(bytes, lt + 1, b'>') {
            if gt > lt + 1 {
                dst.push_str(&src[cursor..lt]);
                cursor = gt + 1;
                scan = cursor;
                continue;
            }
        }
        scan = lt + 1;
    }
    dst.push_str(&src[cursor..]);
}

#[inline(always)]
fn match_entity(src: &str, amp: usize) -> Option<(&'static str, usize)> {
    let bytes = src.as_bytes();
    let limit = (amp + 21).min(bytes.len());
    let semi = bytes[amp + 1..limit]
        .iter()
        .position(|&b| b == b';')
        .map(|o| amp + 1 + o)?;
    let ent = &src[amp..=semi];
    let repl = match ent {
        "&quot;" => Some("\""),
        "&#39;" => Some("'"),
        "&amp;" => Some("&"),
        "&lt;" => Some("<"),
        "&gt;" => Some(">"),
        "&nbsp;" => Some(" "),
        "&mdash;" => Some(" - "),
        "&ndash;" => Some("\u{2013}"),
        "&bull;" => Some("\u{2022}"),
        "&hellip;" => Some("..."),
        _ => {
            let inner = &bytes[amp + 1..semi];
            if inner.starts_with(b"#") {
                let rest = &inner[1..];
                if !rest.is_empty() && (rest[0] == b'x' || rest[0] == b'X') {
                    let hex = &rest[1..];
                    let start = hex.iter().position(|&b| b != b'0').unwrap_or(hex.len());
                    let rem = &hex[start..];
                    if rem.len() == 4
                        && rem[0] == b'2'
                        && rem[1] == b'0'
                        && rem[2] == b'1'
                        && rem[3] == b'4'
                    {
                        Some(" - ")
                    } else {
                        None
                    }
                } else {
                    let start = rest.iter().position(|&b| b != b'0').unwrap_or(rest.len());
                    if &rest[start..] == b"8212" {
                        Some(" - ")
                    } else {
                        None
                    }
                }
            } else {
                None
            }
        }
    };
    repl.map(|r| (r, semi + 1))
}

struct StreamWriter {
    out: String,
    out_units: usize,
    line_buf: String,
    in_ws: bool,
}

impl StreamWriter {
    fn new() -> Self {
        Self {
            out: String::with_capacity(4600),
            out_units: 0,
            line_buf: String::with_capacity(256),
            in_ws: false,
        }
    }

    #[inline(always)]
    fn push_space(&mut self) {
        if !self.in_ws && !self.line_buf.is_empty() {
            self.line_buf.push(' ');
            self.in_ws = true;
        }
    }

    #[inline(always)]
    fn flush_line(&mut self) -> bool {
        let cleaned = self.line_buf.trim_end_matches(' ');
        if !cleaned.is_empty() {
            if !self.out.is_empty() {
                if self.out_units >= 4500 {
                    self.line_buf.clear();
                    self.in_ws = false;
                    return true;
                }
                self.out.push('\n');
                self.out_units += 1;
            }
            if self.out_units >= 4500 {
                self.line_buf.clear();
                self.in_ws = false;
                return true;
            }
            let rem = 4500 - self.out_units;
            let slice = utf16_slice_prefix(cleaned, rem);
            self.out.push_str(slice);
            self.out_units += utf16_len(slice);
        }
        self.line_buf.clear();
        self.in_ws = false;
        self.out_units >= 4500
    }

    fn push_raw_text(&mut self, text: &str) -> bool {
        let bytes = text.as_bytes();
        let mut i = 0usize;
        while i < bytes.len() {
            let b = bytes[i];
            if b == b'&' {
                if let Some((repl, next_i)) = match_entity(text, i) {
                    if self.push_literal(repl) {
                        return true;
                    }
                    i = next_i;
                    continue;
                }
                self.line_buf.push('&');
                self.in_ws = false;
                i += 1;
            } else if b == b'\n' {
                if self.flush_line() {
                    return true;
                }
                i += 1;
            } else if b < 0x80 {
                if matches!(b, b' ' | b'\t' | b'\r' | 0x0B | 0x0C) {
                    self.push_space();
                } else {
                    self.line_buf.push(b as char);
                    self.in_ws = false;
                }
                i += 1;
            } else {
                let ch = text[i..].chars().next().unwrap_or('\0');
                if is_js_whitespace(ch) {
                    self.push_space();
                } else {
                    self.line_buf.push(ch);
                    self.in_ws = false;
                }
                i += ch.len_utf8();
            }
        }
        false
    }

    fn push_literal(&mut self, text: &str) -> bool {
        for ch in text.chars() {
            if ch == '\n' {
                if self.flush_line() {
                    return true;
                }
            } else if is_js_whitespace(ch) {
                self.push_space();
            } else {
                self.line_buf.push(ch);
                self.in_ws = false;
            }
        }
        false
    }
}

/// Checks if a byte slice starts with one of the 12 noise tags; returns (open_len, close_tag).
#[inline(always)]
fn match_noise_tag(bytes: &[u8], nstart: usize) -> Option<(usize, &'static [u8])> {
    let m: Option<(&'static [u8], &'static [u8])> = match bytes[nstart].to_ascii_lowercase() {
        b's' => {
            if starts_with_ci(bytes, nstart, b"script") {
                Some((b"script", b"</script>"))
            } else if starts_with_ci(bytes, nstart, b"style") {
                Some((b"style", b"</style>"))
            } else if starts_with_ci(bytes, nstart, b"svg") {
                Some((b"svg", b"</svg>"))
            } else {
                None
            }
        }
        b'n' => {
            if starts_with_ci(bytes, nstart, b"nav") {
                Some((b"nav", b"</nav>"))
            } else if starts_with_ci(bytes, nstart, b"noscript") {
                Some((b"noscript", b"</noscript>"))
            } else {
                None
            }
        }
        b'i' => {
            if starts_with_ci(bytes, nstart, b"iframe") {
                Some((b"iframe", b"</iframe>"))
            } else {
                None
            }
        }
        b'h' => {
            if starts_with_ci(bytes, nstart, b"header") {
                Some((b"header", b"</header>"))
            } else {
                None
            }
        }
        b'f' => {
            if starts_with_ci(bytes, nstart, b"footer") {
                Some((b"footer", b"</footer>"))
            } else if starts_with_ci(bytes, nstart, b"form") {
                Some((b"form", b"</form>"))
            } else {
                None
            }
        }
        b'a' => {
            if starts_with_ci(bytes, nstart, b"aside") {
                Some((b"aside", b"</aside>"))
            } else {
                None
            }
        }
        b'b' => {
            if starts_with_ci(bytes, nstart, b"button") {
                Some((b"button", b"</button>"))
            } else {
                None
            }
        }
        b'd' => {
            if starts_with_ci(bytes, nstart, b"dialog") {
                Some((b"dialog", b"</dialog>"))
            } else {
                None
            }
        }
        _ => None,
    };
    let (open, close) = m?;
    if has_word_boundary_after(bytes, nstart + open.len()) {
        Some((open.len(), close))
    } else {
        None
    }
}

/// Recursively streams HTML fragment `[start..end]` directly into StreamWriter in ONE single pass!
/// Zero intermediate 100KB buffer copies, and aborts the instant `out_units >= 4500`!
fn stream_html(src: &str, writer: &mut StreamWriter) -> bool {
    let bytes = src.as_bytes();
    let mut i = 0usize;
    let mut tmp = String::new();
    let mut cell_buf = String::new();
    let mut cells: Vec<String> = Vec::new();

    while i < bytes.len() {
        let Some(lt) = find_byte(bytes, i, b'<') else {
            return writer.push_raw_text(&src[i..]);
        };
        if lt > i && writer.push_raw_text(&src[i..lt]) {
            return true;
        }
        if lt + 2 >= bytes.len() {
            return writer.push_raw_text(&src[lt..]);
        }

        // 1. HTML comment <!--...-->
        if bytes[lt..].starts_with(b"<!--") {
            if let Some(rel) = src[lt + 4..].find("-->") {
                writer.push_space();
                i = lt + 4 + rel + 3;
                continue;
            }
        }

        let nstart = lt + 1;
        // 2. Noise blocks (<script>, <style>, <nav>, <header>, <footer>, <aside>, <form>, <button>, <dialog>, <noscript>, <svg>, <iframe>)
        if let Some((olen, close_tag)) = match_noise_tag(bytes, nstart) {
            if let Some(close_pos) = find_closing_tag_ci(bytes, nstart + olen, close_tag) {
                writer.push_space();
                i = close_pos + close_tag.len();
                continue;
            }
        }

        let b1 = bytes[nstart].to_ascii_lowercase();

        // 3. <pre><code>...</code></pre>
        if b1 == b'p' && starts_with_ci(bytes, nstart, b"pre") && has_word_boundary_after(bytes, nstart + 3) {
            if let Some(gt1) = find_byte(bytes, nstart + 3, b'>') {
                let clt = gt1 + 1;
                if starts_with_ci(bytes, clt, b"<code") && has_word_boundary_after(bytes, clt + 5) {
                    if let Some(gt2) = find_byte(bytes, clt + 5, b'>') {
                        if let Some(cpos) = find_closing_tag_ci(bytes, gt2 + 1, b"</code></pre>") {
                            strip_all_tags_into(&src[gt2 + 1..cpos], &mut tmp);
                            if writer.flush_line()
                                || writer.push_literal("```\n")
                                || writer.push_raw_text(js_trim(&tmp))
                                || writer.flush_line()
                                || writer.push_literal("```\n")
                            {
                                return true;
                            }
                            i = cpos + b"</code></pre>".len();
                            continue;
                        }
                    }
                }
            }
        }

        // 4. <code>...</code>
        if b1 == b'c' && starts_with_ci(bytes, nstart, b"code") && has_word_boundary_after(bytes, nstart + 4) {
            if let Some(gt) = find_byte(bytes, nstart + 4, b'>') {
                if let Some(cpos) = find_closing_tag_ci(bytes, gt + 1, b"</code>") {
                    strip_all_tags_into(&src[gt + 1..cpos], &mut tmp);
                    writer.push_space();
                    if writer.push_literal("`")
                        || writer.push_raw_text(js_trim(&tmp))
                        || writer.push_literal("`")
                    {
                        return true;
                    }
                    writer.push_space();
                    i = cpos + b"</code>".len();
                    continue;
                }
            }
        }

        // 5. <h1>..<h6>
        if b1 == b'h' && matches!(bytes[nstart + 1], b'1'..=b'6') && has_word_boundary_after(bytes, nstart + 2) {
            if let Some(gt) = find_byte(bytes, nstart + 2, b'>') {
                let level = bytes[nstart + 1];
                let found_close = if level <= b'3' {
                    let close: &[u8] = match level {
                        b'1' => b"</h1>",
                        b'2' => b"</h2>",
                        _ => b"</h3>",
                    };
                    find_closing_tag_ci(bytes, gt + 1, close).map(|p| (p, 5usize))
                } else {
                    let mut cscan = gt + 1;
                    let mut found = None;
                    while let Some(clt) = find_byte(bytes, cscan, b'<') {
                        if clt + 4 < bytes.len()
                            && bytes[clt + 1] == b'/'
                            && bytes[clt + 2].to_ascii_lowercase() == b'h'
                            && matches!(bytes[clt + 3], b'4'..=b'6')
                            && bytes[clt + 4] == b'>'
                        {
                            found = Some((clt, 5usize));
                            break;
                        }
                        cscan = clt + 1;
                    }
                    found
                };
                if let Some((cpos, clen)) = found_close {
                    let pfx = match level {
                        b'1' => "# ",
                        b'2' => "## ",
                        b'3' => "### ",
                        _ => "#### ",
                    };
                    if writer.flush_line()
                        || writer.push_literal(pfx)
                        || stream_html(&src[gt + 1..cpos], writer)
                        || writer.flush_line()
                    {
                        return true;
                    }
                    i = cpos + clen;
                    continue;
                }
            }
        }

        // 6. <blockquote>
        if b1 == b'b' && starts_with_ci(bytes, nstart, b"blockquote") && has_word_boundary_after(bytes, nstart + 10) {
            if let Some(gt) = find_byte(bytes, nstart + 10, b'>') {
                if let Some(cpos) = find_closing_tag_ci(bytes, gt + 1, b"</blockquote>") {
                    if writer.flush_line()
                        || writer.push_literal("> ")
                        || stream_html(&src[gt + 1..cpos], writer)
                        || writer.flush_line()
                    {
                        return true;
                    }
                    i = cpos + b"</blockquote>".len();
                    continue;
                }
            }
        }

        // 7. <tr>...</tr>
        if b1 == b't' && bytes[nstart + 1].to_ascii_lowercase() == b'r' && has_word_boundary_after(bytes, nstart + 2) {
            if let Some(gt) = find_byte(bytes, nstart + 2, b'>') {
                if let Some(cpos) = find_closing_tag_ci(bytes, gt + 1, b"</tr>") {
                    let row = &src[gt + 1..cpos];
                    let rbytes = row.as_bytes();
                    cells.clear();
                    let mut rscan = 0usize;
                    while let Some(clt) = find_byte(rbytes, rscan, b'<') {
                        let is_td = starts_with_ci(rbytes, clt + 1, b"td")
                            && has_word_boundary_after(rbytes, clt + 3);
                        let is_th = !is_td
                            && starts_with_ci(rbytes, clt + 1, b"th")
                            && has_word_boundary_after(rbytes, clt + 3);
                        if is_td || is_th {
                            if let Some(cgt) = find_byte(rbytes, clt + 3, b'>') {
                                let mut escan = cgt + 1;
                                let mut found_end = None;
                                while let Some(elt) = find_byte(rbytes, escan, b'<') {
                                    if starts_with_ci(rbytes, elt, b"</td>")
                                        || starts_with_ci(rbytes, elt, b"</th>")
                                    {
                                        found_end = Some(elt);
                                        break;
                                    }
                                    escan = elt + 1;
                                }
                                if let Some(epos) = found_end {
                                    strip_all_tags_into(&row[cgt + 1..epos], &mut cell_buf);
                                    cells.push(js_trim(&cell_buf).to_owned());
                                    rscan = epos + 5;
                                    continue;
                                }
                            }
                        }
                        rscan = clt + 1;
                    }
                    if !cells.is_empty() {
                        if writer.push_literal("| ") {
                            return true;
                        }
                        for (idx, cell) in cells.iter().enumerate() {
                            if idx > 0 && writer.push_literal(" | ") {
                                return true;
                            }
                            if writer.push_raw_text(cell) {
                                return true;
                            }
                        }
                        if writer.push_literal(" |") || writer.flush_line() {
                            return true;
                        }
                    }
                    i = cpos + 5;
                    continue;
                }
            }
        }

        // 8. <li>...</li>
        if b1 == b'l' && bytes[nstart + 1].to_ascii_lowercase() == b'i' && has_word_boundary_after(bytes, nstart + 2) {
            if let Some(gt) = find_byte(bytes, nstart + 2, b'>') {
                if let Some(cpos) = find_closing_tag_ci(bytes, gt + 1, b"</li>") {
                    if writer.flush_line()
                        || writer.push_literal("- ")
                        || stream_html(&src[gt + 1..cpos], writer)
                    {
                        return true;
                    }
                    i = cpos + 5;
                    continue;
                }
            }
        }

        // 9. <strong> / <b>
        if (b1 == b's' && starts_with_ci(bytes, nstart, b"strong") && has_word_boundary_after(bytes, nstart + 6))
            || (b1 == b'b' && has_word_boundary_after(bytes, nstart + 1))
        {
            let olen = if b1 == b's' { 6 } else { 1 };
            if let Some(gt) = find_byte(bytes, nstart + olen, b'>') {
                let mut cscan = gt + 1;
                let mut found = None;
                while let Some(clt) = find_byte(bytes, cscan, b'<') {
                    if starts_with_ci(bytes, clt, b"</strong>") {
                        found = Some((clt, 9usize));
                        break;
                    }
                    if starts_with_ci(bytes, clt, b"</b>") {
                        found = Some((clt, 4usize));
                        break;
                    }
                    cscan = clt + 1;
                }
                if let Some((cpos, clen)) = found {
                    if writer.push_literal("**")
                        || stream_html(&src[gt + 1..cpos], writer)
                        || writer.push_literal("**")
                    {
                        return true;
                    }
                    i = cpos + clen;
                    continue;
                }
            }
        }

        // 10. <em> / <i>
        if (b1 == b'e' && starts_with_ci(bytes, nstart, b"em") && has_word_boundary_after(bytes, nstart + 2))
            || (b1 == b'i' && has_word_boundary_after(bytes, nstart + 1))
        {
            let olen = if b1 == b'e' { 2 } else { 1 };
            if let Some(gt) = find_byte(bytes, nstart + olen, b'>') {
                let mut cscan = gt + 1;
                let mut found = None;
                while let Some(clt) = find_byte(bytes, cscan, b'<') {
                    if starts_with_ci(bytes, clt, b"</em>") {
                        found = Some((clt, 5usize));
                        break;
                    }
                    if starts_with_ci(bytes, clt, b"</i>") {
                        found = Some((clt, 4usize));
                        break;
                    }
                    cscan = clt + 1;
                }
                if let Some((cpos, clen)) = found {
                    if writer.push_literal("*")
                        || stream_html(&src[gt + 1..cpos], writer)
                        || writer.push_literal("*")
                    {
                        return true;
                    }
                    i = cpos + clen;
                    continue;
                }
            }
        }

        // 11. <br\s*/?>
        if b1 == b'b' && bytes[nstart + 1].to_ascii_lowercase() == b'r' {
            let mut p = nstart + 2;
            while p < bytes.len() {
                let ch = src[p..].chars().next().unwrap_or('\0');
                if is_js_whitespace(ch) {
                    p += ch.len_utf8();
                } else {
                    break;
                }
            }
            if p < bytes.len() && bytes[p] == b'/' {
                p += 1;
            }
            if p < bytes.len() && bytes[p] == b'>' {
                if writer.flush_line() {
                    return true;
                }
                i = p + 1;
                continue;
            }
        }

        // 12. <p>...</p>
        if b1 == b'p' && has_word_boundary_after(bytes, nstart + 1) {
            if let Some(gt) = find_byte(bytes, nstart + 1, b'>') {
                if let Some(cpos) = find_closing_tag_ci(bytes, gt + 1, b"</p>") {
                    if writer.flush_line()
                        || stream_html(&src[gt + 1..cpos], writer)
                        || writer.flush_line()
                    {
                        return true;
                    }
                    i = cpos + 4;
                    continue;
                }
            }
        }

        // 13. </div>, </section>, </article>
        if b1 == b'/' {
            let closer_len = if starts_with_ci(bytes, lt, b"</div>") {
                Some(6)
            } else if starts_with_ci(bytes, lt, b"</section>") {
                Some(10)
            } else if starts_with_ci(bytes, lt, b"</article>") {
                Some(10)
            } else {
                None
            };
            if let Some(clen) = closer_len {
                if writer.flush_line() {
                    return true;
                }
                i = lt + clen;
                continue;
            }
        }

        // 14. Generic <[^>]+> -> ' '
        if let Some(gt) = find_byte(bytes, lt + 1, b'>') {
            if gt > lt + 1 {
                writer.push_space();
                i = gt + 1;
                continue;
            }
        }

        // Literal '<'
        writer.line_buf.push('<');
        writer.in_ws = false;
        i = lt + 1;
    }

    false
}

#[napi(js_name = "extractFitMarkdownContent", catch_unwind)]
pub fn extract_fit_markdown_content(
    raw_html: Option<Either<String, Unknown<'_>>>,
    _source_url: Option<Unknown<'_>>,
) -> Result<String> {
    let raw = match raw_html {
        Some(Either::A(s)) if !s.is_empty() => s,
        _ => return Ok(String::new()),
    };

    if !raw.contains("<html")
        && !raw.contains("<body")
        && !raw.contains("<div")
        && !raw.contains("<p")
    {
        return Ok(js_trim(utf16_slice_prefix(&raw, 4500)).to_owned());
    }

    let div_kws: &[&[u8]] = &[
        b"main-content",
        b"post-content",
        b"article-body",
        b"entry-content",
        b"markdown-body",
        b"documentation",
        b"docs-content",
    ];
    let sec_kws: &[&[u8]] = &[b"content", b"article", b"docs"];

    let isolated = find_semantic_container(&raw, b"article", b"</article>", None)
        .filter(|m| utf16_len(m) > 300)
        .or_else(|| {
            find_semantic_container(&raw, b"main", b"</main>", None).filter(|m| utf16_len(m) > 300)
        })
        .or_else(|| {
            find_semantic_container(&raw, b"div", b"</div>", Some(div_kws))
                .filter(|m| utf16_len(m) > 300)
        })
        .or_else(|| {
            find_semantic_container(&raw, b"section", b"</section>", Some(sec_kws))
                .filter(|m| utf16_len(m) > 300)
        })
        .unwrap_or(raw.as_str());

    // ZERO intermediate 100KB buffer copies: stream directly into 4500-char output and early-stop!
    let mut writer = StreamWriter::new();
    stream_html(isolated, &mut writer);
    writer.flush_line();
    Ok(writer.out)
}
