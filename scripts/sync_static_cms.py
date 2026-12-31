#!/usr/bin/env python3
"""Sync SEED CMS data from js/cms-data.js into JSON stores, pre-rendered HTML
sections, static /blog/<slug>.html pages, and sitemap.xml.
"""

from __future__ import annotations

import html
import json
import math
import os
import re
import subprocess
from datetime import datetime
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent


def load_cms_seed() -> dict:
    script = """
    const fs = require('fs');
    const vm = require('vm');
    const store = {};
    const sandbox = {
      window: {},
      document: {
        dispatchEvent: () => {},
        querySelector: () => null,
        createElement: () => ({}),
        head: { appendChild: () => {} },
      },
      CustomEvent: function (name, opts) { return { name, opts }; },
      localStorage: {
        getItem: (k) => (k in store ? store[k] : null),
        setItem: (k, v) => { store[k] = String(v); },
        removeItem: (k) => { delete store[k]; },
      },
      sessionStorage: {
        getItem: () => '',
        setItem: () => {},
        removeItem: () => {},
      },
      fetch: () => Promise.reject(new Error('offline')),
      console: { warn: () => {}, error: () => {}, log: () => {} },
    };
    sandbox.window = sandbox;
    const code = fs.readFileSync('js/cms-data.js', 'utf8');
    vm.runInNewContext(code, sandbox);
    const out = {
      seo: JSON.parse(store['sanna_cms_seo'] || '{}'),
      blogs: JSON.parse(store['sanna_cms_blogs'] || '[]'),
      testimonials: JSON.parse(store['sanna_cms_testimonials'] || '[]'),
      caseStudies: JSON.parse(store['sanna_cms_case_studies'] || '[]'),
      portfolio: JSON.parse(store['sanna_cms_portfolio'] || '[]'),
      pricing: JSON.parse(store['sanna_cms_pricing'] || '{}'),
    };
    process.stdout.write(JSON.stringify(out));
    """
    res = subprocess.run(
        ["node", "-e", script],
        cwd=ROOT,
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(res.stdout)


def replace_between(text: str, marker: str, replacement: str) -> str:
    start_tag = f"<!-- {marker}:START -->"
    end_tag = f"<!-- {marker}:END -->"
    pattern = re.compile(re.escape(start_tag) + r".*?" + re.escape(end_tag), re.S)
    if not pattern.search(text):
        raise ValueError(f"Markers {start_tag}..{end_tag} not found")
    return pattern.sub(f"{start_tag}{replacement}{end_tag}", text, count=1)


def fmt_date(iso_str: str, fmt: str = "%-d %b %Y") -> str:
    try:
        dt = datetime.fromisoformat(iso_str.replace("Z", "+00:00"))
        safe_fmt = fmt.replace("%-d", str(dt.day))
        return dt.strftime(safe_fmt)
    except Exception:
        return ""


def strip_html(raw: str) -> str:
    return re.sub(r"<[^>]+>", " ", raw or "").strip()


def esc(s: str) -> str:
    return html.escape(str(s or ""), quote=True)


def render_proof_cards(testimonials: list[dict]) -> str:
    cards = []
    for t in testimonials:
        name = t.get("name") or ""
        initials = "".join(w[0] for w in name.split() if w)[:2] or "?"
        industry = t.get("industry") or ""
        badge = f"Verified {industry} Project" if industry else "Verified Client Outcome"
        role = t.get("role") or ""
        company = t.get("company") or ""
        role_line = f"{role} · {company}" if role and company else (role or company)
        live_url = t.get("liveUrl") or ""
        link_html = (
            f'<br><a href="{esc(live_url)}" target="_blank" rel="noopener noreferrer" '
            'style="display:inline-block;margin-top:8px;font-size:0.78rem;font-weight:700;'
            'color:var(--color-accent);text-decoration:none;">Verify Live Deployment &nearr;</a>'
            if live_url
            else ""
        )
        avatar = t.get("avatar") or ""
        avatar_inner = f'<img src="{esc(avatar)}" alt="{esc(name)}">' if avatar else esc(initials)
        cards.append(
            f'<div class="testimonial-card" data-proof-id="{esc(t.get("id", ""))}">\n'
            f'  <div class="testimonial-stars" style="font-size:0.75rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--color-accent);">{esc(badge)}</div>\n'
            f'  <p class="testimonial-quote">{esc(t.get("content", ""))}{link_html}</p>\n'
            f'  <div class="testimonial-author">\n'
            f'    <div class="testimonial-avatar">{avatar_inner}</div>\n'
            f'    <div>\n'
            f'      <div class="testimonial-name">{esc(name)}</div>\n'
            f'      <div class="testimonial-role">{esc(role_line)}</div>\n'
            f'    </div>\n'
            f'  </div>\n'
            f'</div>'
        )
    return "\n        ".join(cards)


def render_blog_preview(blogs: list[dict]) -> str:
    icons = {"Artificial Intelligence": "🤖", "Technology": "💻", "Digital Marketing": "📈", "Cloud": "☁️"}
    published = [b for b in blogs if b.get("published", True) is not False][:3]
    out = []
    for p in published:
        slug = p.get("slug") or ""
        cat = p.get("category") or ""
        cover = p.get("coverImage") or ""
        cover_html = (
            f'<img src="{esc(cover)}" alt="{esc(p.get("title", ""))}">'
            if cover
            else f'<span class="bp-placeholder">{icons.get(cat, "📝")}</span>'
        )
        cat_html = f'<span class="bp-cat">{esc(cat)}</span>' if cat else ""
        date_txt = fmt_date(p.get("createdAt", ""))
        excerpt = (p.get("excerpt") or "")[:110]
        out.append(
            f'<a href="blog/{quote(slug)}.html" class="blog-preview-card animate-in in-view" data-blog-slug="{esc(slug)}">\n'
            f'          <div class="bp-cover">\n'
            f'            {cover_html}\n'
            f'          </div>\n'
            f'          <div class="bp-body">\n'
            f'            {cat_html}\n'
            f'            <div class="bp-date"><i class="fa-regular fa-calendar" style="color:var(--color-accent);margin-right:5px;"></i>{esc(date_txt)}</div>\n'
            f'            <h3 class="bp-title">{esc(p.get("title", ""))}</h3>\n'
            f'            <p class="bp-excerpt">{esc(excerpt)}...</p>\n'
            f'            <span class="bp-link">Read More <i class="fa-solid fa-arrow-right"></i></span>\n'
            f'          </div>\n'
            f'        </a>'
        )
    return "\n        ".join(out)


def render_case_studies(case_studies: list[dict]) -> tuple[str, str]:
    icons = {
        "Manufacturing": "⚙️",
        "Healthcare": "🏥",
        "Retail": "🛍️",
        "Education": "📚",
        "Fintech": "💹",
        "Government": "🏛️",
        "Startup": "🚀",
        "Hospitality": "🏨",
        "Transport": "🚌",
    }
    industries: list[str] = []
    for c in case_studies:
        ind = c.get("industry")
        if ind and ind not in industries:
            industries.append(ind)

    filter_btns = ['<button class="filter-btn active" data-ind="all">All Case Studies</button>']
    for ind in industries:
        filter_btns.append(f'<button class="filter-btn" data-ind="{esc(ind)}">{esc(ind)}</button>')

    cards = []
    for c in case_studies:
        ind = c.get("industry") or ""
        title = c.get("title") or ""
        client = c.get("client") or ""
        img = c.get("image") or ""
        visual = (
            f'<img src="{esc(img)}" alt="{esc(title)}">'
            if img
            else f'<span class="cs-card-visual-icon">{icons.get(ind, "🌐")}</span>'
        )
        feat = '<span class="cs-featured-badge">⭐ Verified Case Study</span>' if c.get("featured") else ""
        ind_tag = f'<span class="cs-industry-tag"><i class="fa-solid fa-industry"></i> {esc(ind)}</span>' if ind else ""
        challenge = c.get("challenge") or ""
        challenge_html = f'<div class="cs-section-label">The Challenge</div><p class="cs-text">{esc(challenge)}</p>' if challenge else ""
        sol = c.get("solution") or ""
        sol_short = sol[:220] + ("..." if len(sol) > 220 else "")
        sol_html = f'<div class="cs-section-label">Our Solution</div><p class="cs-text">{esc(sol_short)}</p>' if sol else ""
        results = c.get("results") or []
        res_html = ""
        if results:
            items = "".join(f'<div class="cs-result-item">{esc(r)}</div>' for r in results[:4])
            res_html = f'<div class="cs-section-label">Documented Results</div><div class="cs-results">{items}</div>'
        tags = c.get("tags") or []
        tag_spans = "".join(f'<span class="cs-tag">{esc(t)}</span>' for t in tags)
        tags_html = f'<div class="cs-tags">{tag_spans}</div>' if tags else ""
        live_url = c.get("liveUrl") or ""
        live_html = (
            f'<div style="margin-top:18px;"><a href="{esc(live_url)}" target="_blank" rel="noopener noreferrer" '
            'style="color:var(--color-accent);font-weight:700;font-size:0.86rem;text-decoration:none;">Verify Live Project &nearr;</a></div>'
            if live_url
            else ""
        )
        cards.append(
            f'<article class="cs-card animate-in in-view" data-cs-id="{esc(c.get("id", ""))}" data-industry="{esc(ind)}">\n'
            f'  <div class="cs-card-visual">{visual}{feat}</div>\n'
            f'  <div class="cs-card-body">\n'
            f'    {ind_tag}\n'
            f'    <h2 class="cs-title">{esc(title)}</h2>\n'
            f'    <p class="cs-client"><i class="fa-solid fa-building" style="color:var(--color-accent);margin-right:6px;"></i>{esc(client)}</p>\n'
            f'    {challenge_html}\n'
            f'    {sol_html}\n'
            f'    {res_html}\n'
            f'    {tags_html}\n'
            f'    {live_html}\n'
            f'  </div>\n'
            f'</article>'
        )
    return "\n        ".join(filter_btns), "\n      ".join(cards)


def render_portfolio(items: list[dict]) -> str:
    branding_logos = []
    seen = set()
    for p in items:
        if p.get("type") == "branding":
            logo_titles = p.get("logoTitles") or {}
            imgs = p.get("images") or ([p["image"]] if p.get("image") else [])
            for img in imgs:
                if img and img not in seen:
                    seen.add(img)
                    branding_logos.append((img, logo_titles.get(img) or p.get("title") or "Brand Logo"))

    parts = []
    if branding_logos:
        logo_cards = []
        for src, title in branding_logos:
            src_attr = quote(src) if not src.startswith("data:") else src
            safe_title_js = title.replace("'", "\\'")
            logo_cards.append(
                f'<div class="pure-logo-card animate-in in-view" title="{esc(title)}">\n'
                f'  <img src="{esc(src_attr)}" alt="{esc(title)}" loading="lazy" onclick="openLightbox(this.src, \'{esc(safe_title_js)}\')">\n'
                f'</div>'
            )
        parts.append(
            '<div data-portfolio-section="branding" style="grid-column: 1 / -1; width: 100%; margin-bottom: 40px; padding-bottom: 40px; border-bottom: 1px solid var(--color-border-light);">\n'
            '  <div class="brand-all-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">\n'
            '    <h3 style="font-family: var(--font-heading); font-size: 1.4rem; font-weight: 800; color: var(--color-charcoal);"><i class="fa-solid fa-palette" style="color:var(--color-accent);margin-right:8px;"></i> Brand Logos Showcase</h3>\n'
            f'    <button onclick="switchFilterTab(\'branding\')" style="background:none;border:none;color:var(--color-accent);font-weight:700;cursor:pointer;font-size:0.85rem;">View All Logos ({len(branding_logos)}) &rarr;</button>\n'
            '  </div>\n'
            '  <div class="brand-mode-header is-hidden" style="text-align: center; margin-bottom: 35px;">\n'
            '    <h2 style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 800; color: var(--color-charcoal); margin-bottom: 8px;">Brand Logos Showcase</h2>\n'
            '    <p style="color: var(--color-gray); font-size: 0.95rem;">All corporate logos and brand assets. Click any logo to view in full resolution.</p>\n'
            '  </div>\n'
            f'  <div class="pure-logos-grid">{"".join(logo_cards)}</div>\n'
            '</div>'
        )

    for p in items:
        p_type = p.get("type") or "website"
        if p_type == "branding":
            continue
        title = p.get("title") or ""
        client = p.get("client") or ""
        desc = p.get("description") or ""
        imgs = p.get("images") or ([p["image"]] if p.get("image") else [])
        primary = imgs[0] if imgs else ""
        feat_cls = " featured" if p.get("featured") else ""
        feat_badge = '<span class="p-featured-badge"><i class="fa-solid fa-star"></i> Featured</span>' if p.get("featured") else ""
        client_html = f'<i class="fa-solid fa-building" style="color:var(--color-accent);margin-right:5px;"></i>{esc(client)}' if client else "&nbsp;"

        if p_type == "website":
            visual = f'<img src="{esc(quote(primary))}" alt="{esc(title)}">' if primary else '<i class="fa-solid fa-globe" style="font-size:3rem;color:var(--color-accent);"></i>'
            stack = p.get("techStack") or ["Web Platform"]
            tags_html = "".join(f'<span class="p-tech-tag">{esc(t)}</span>' for t in stack[:5])
            live_url = p.get("liveUrl") or ""
            if live_url and live_url != "#":
                action_html = f'<a href="{esc(live_url)}" class="p-btn p-btn-primary" target="_blank" rel="noopener noreferrer">Visit Website <i class="fa-solid fa-arrow-up-right-from-square"></i></a>'
            else:
                action_html = '<span class="p-btn p-btn-secondary" style="opacity:0.6;cursor:default;"><i class="fa-solid fa-lock"></i> Private Platform</span>'
            parts.append(
                f'<article class="portfolio-card{feat_cls} animate-in in-view" data-portfolio-id="{esc(p.get("id", ""))}" data-portfolio-type="website">\n'
                f'  <div class="p-card-visual">{visual}{feat_badge}<span class="p-cat-badge"><i class="fa-solid fa-globe"></i> Website</span></div>\n'
                f'  <div class="p-card-body">\n'
                f'    <div class="p-card-client">{client_html}</div>\n'
                f'    <h2 class="p-card-title">{esc(title)}</h2>\n'
                f'    <p class="p-card-desc">{esc(desc)}</p>\n'
                f'    <div class="p-meta-zone">{tags_html}</div>\n'
                f'    <div class="p-actions-row">{action_html}</div>\n'
                f'  </div>\n'
                f'</article>'
            )
        elif p_type == "brochure":
            visual = f'<img src="{esc(quote(primary))}" alt="{esc(title)}">' if primary else '<i class="fa-solid fa-file-pdf" style="font-size:3.5rem;color:#ef4444;"></i>'
            doc_url = quote(p.get("fileUrl") or "Sanna_Corporate_Profile.pdf")
            doc_name = p.get("fileName") or f"{title}.pdf"
            file_size = p.get("fileSize") or ""
            size_html = f"({esc(file_size)})" if file_size else ""
            safe_title_js = title.replace("'", "\\'")
            parts.append(
                f'<article class="portfolio-card{feat_cls} animate-in in-view" data-portfolio-id="{esc(p.get("id", ""))}" data-portfolio-type="brochure">\n'
                f'  <div class="p-card-visual">{visual}{feat_badge}<span class="p-cat-badge" style="background:#ef4444;"><i class="fa-solid fa-file-pdf"></i> Brochure</span></div>\n'
                f'  <div class="p-card-body">\n'
                f'    <div class="p-card-client">{client_html}</div>\n'
                f'    <h2 class="p-card-title">{esc(title)}</h2>\n'
                f'    <p class="p-card-desc">{esc(desc)}</p>\n'
                f'    <div class="p-meta-zone"><div class="p-doc-info" title="{esc(doc_name)}"><i class="fa-solid fa-file-arrow-down" style="color:var(--color-accent);margin-right:4px;"></i><strong>{esc(doc_name)}</strong> {size_html}</div></div>\n'
                f'    <div class="p-actions-row">\n'
                f'      <button class="p-btn p-btn-primary" onclick="readBrochure(\'{esc(doc_url)}\', \'{esc(safe_title_js)}\')"><i class="fa-solid fa-book-open"></i> Read</button>\n'
                f'      <a href="{esc(doc_url)}" download="{esc(doc_name)}" class="p-btn p-btn-secondary" target="_blank"><i class="fa-solid fa-download"></i> PDF</a>\n'
                f'    </div>\n'
                f'  </div>\n'
                f'</article>'
            )
    return "\n      ".join(parts)


def render_blog_index(blogs: list[dict]) -> tuple[str, str]:
    icons = {"Artificial Intelligence": "🤖", "Technology": "💻", "Digital Marketing": "📈", "Cloud": "☁️", "Innovation": "🔬"}
    published = [b for b in blogs if b.get("published", True) is not False]
    cats: list[str] = []
    for b in published:
        c = b.get("category")
        if c and c not in cats:
            cats.append(c)
    filter_btns = ['<button class="filter-btn active" data-cat="all">All Posts</button>']
    for c in cats:
        filter_btns.append(f'<button class="filter-btn" data-cat="{esc(c)}">{esc(c)}</button>')

    cards = []
    for p in published:
        slug = p.get("slug") or ""
        cat = p.get("category") or ""
        title = p.get("title") or ""
        cover = p.get("coverImage") or ""
        cover_html = (
            f'<img src="{esc(cover)}" alt="{esc(title)}" loading="lazy">'
            if cover
            else f'<div class="blog-cover-placeholder">{icons.get(cat, "📝")}</div>'
        )
        cat_badge = f'<span class="blog-cat-badge">{esc(cat)}</span>' if cat else ""
        date_txt = fmt_date(p.get("createdAt", ""))
        author = p.get("author") or ""
        author_html = f'<span><i class="fa-regular fa-user"></i> {esc(author)}</span>' if author else ""
        cards.append(
            f'<article class="blog-card animate-in in-view" data-blog-slug="{esc(slug)}" data-category="{esc(cat)}">\n'
            f'  <div class="blog-cover">{cover_html}</div>\n'
            f'  <div class="blog-body">\n'
            f'    {cat_badge}\n'
            f'    <div class="blog-meta"><span><i class="fa-regular fa-calendar"></i> {esc(date_txt)}</span>{author_html}</div>\n'
            f'    <h2 class="blog-card-title">{esc(title)}</h2>\n'
            f'    <p class="blog-card-excerpt">{esc(p.get("excerpt", ""))}</p>\n'
            f'    <a href="blog/{quote(slug)}.html" class="blog-card-link">Read Article <i class="fa-solid fa-arrow-right"></i></a>\n'
            f'  </div>\n'
            f'</article>'
        )
    return "\n        ".join(filter_btns), "\n      ".join(cards)


def build_static_blog_page(post: dict) -> str:
    slug = post["slug"]
    title = post["title"]
    excerpt = post.get("excerpt") or ""
    cat = post.get("category") or "Technology"
    author = post.get("author") or "Sanna Innovations Engineering Group"
    created_at = post.get("createdAt") or "2026-08-01T10:00:00.000Z"
    date_long = fmt_date(created_at, "%d %B %Y")
    body_html = post.get("content") or f"<p>{esc(excerpt)}</p>"
    word_count = max(1, len(strip_html(body_html).split()))
    read_mins = max(1, math.ceil(word_count / 200))
    cover = post.get("coverImage") or ""
    og_image = f"https://sannainnovations.com/{quote(cover)}" if cover else "https://sannainnovations.com/sanna_logo_new_trans.png"
    canonical = f"https://sannainnovations.com/blog/{quote(slug)}.html"
    icons = {"Artificial Intelligence": "🤖", "Technology": "💻", "Digital Marketing": "📈", "Cloud": "☁️"}
    cover_block = (
        f'<img src="/{esc(quote(cover))}" alt="{esc(title)}">'
        if cover
        else f'<div class="post-cover-placeholder">{icons.get(cat, "📝")}</div>'
    )

    ld_json = json.dumps(
        {
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Article",
                    "@id": f"{canonical}#article",
                    "headline": title,
                    "description": excerpt,
                    "datePublished": created_at,
                    "image": og_image,
                    "author": {"@type": "Organization", "name": author},
                    "publisher": {
                        "@type": "Organization",
                        "name": "Sanna Innovations",
                        "url": "https://sannainnovations.com",
                        "logo": "https://sannainnovations.com/sanna_logo_new_trans.png",
                    },
                    "mainEntityOfPage": canonical,
                },
                {
                    "@type": "BreadcrumbList",
                    "@id": f"{canonical}#breadcrumb",
                    "itemListElement": [
                        {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://sannainnovations.com/"},
                        {"@type": "ListItem", "position": 2, "name": "Blog", "item": "https://sannainnovations.com/blog.html"},
                        {"@type": "ListItem", "position": 3, "name": title, "item": canonical},
                    ],
                },
            ],
        },
        indent=2,
        ensure_ascii=False,
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <!-- Google tag (gtag.js) for GA4 + Google Ads -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-T8NW7LCK6N"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('js', new Date());

    gtag('config', 'G-T8NW7LCK6N');
    gtag('config', 'AW-18362407543');
  </script>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" sizes="192x192" href="/sanna-icon.png?v=20261210-2" />
  <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png?v=20261210-2" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=20261210-2" />
  <link rel="shortcut icon" href="/favicon.ico?v=20261210-2" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=20261210-2" />
  <title>{esc(title)} | Sanna Innovations</title>
  <meta name="description" content="{esc(excerpt)}" />
  <link rel="canonical" href="{esc(canonical)}" />

  <!-- Open Graph / Social Media -->
  <meta property="og:type" content="article">
  <meta property="og:title" content="{esc(title)} | Sanna Innovations">
  <meta property="og:description" content="{esc(excerpt)}">
  <meta property="og:url" content="{esc(canonical)}">
  <meta property="og:image" content="{esc(og_image)}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(title)} | Sanna Innovations">
  <meta name="twitter:description" content="{esc(excerpt)}">
  <meta name="twitter:image" content="{esc(og_image)}">

  <!-- JSON-LD Schema Markup -->
  <script type="application/ld+json">
{ld_json}
  </script>
  <link rel="stylesheet" href="/css/global.css?v=20261219-1">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    .post-hero {{
      background: var(--glass-bg-dark);
      border-bottom: 1px solid var(--glass-border-dark);
      padding: 120px 0 60px;
    }}
    .post-hero-inner {{ max-width: 800px; margin: 0 auto; padding: 0 4%; }}
    .post-breadcrumb {{
      display: flex; align-items: center; gap: 8px;
      font-size: 0.8rem; color: var(--color-gray); margin-bottom: 20px;
    }}
    .post-breadcrumb a {{ color: var(--color-gray); text-decoration: none; transition: color 0.2s; }}
    .post-breadcrumb a:hover {{ color: var(--color-accent); }}
    .post-category {{
      display: inline-block; background: var(--color-accent); color: var(--color-white);
      padding: 4px 14px; border-radius: 50px; font-size: 0.72rem; font-weight: 800;
      letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 20px;
    }}
    .post-title {{ font-family: var(--font-heading); font-size: clamp(1.8rem, 4vw, 2.8rem); font-weight: 800; color: var(--color-charcoal); line-height: 1.2; margin-bottom: 20px; }}
    .post-meta {{ display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }}
    .post-meta span {{ display: flex; align-items: center; gap: 8px; font-size: 0.85rem; color: var(--color-gray); }}
    .post-meta i {{ color: var(--color-accent); }}
    .post-cover {{
      max-width: 800px; margin: 30px auto 0; padding: 0 4%;
    }}
    .post-cover img {{ display: block; width: auto; max-width: 100%; max-height: 680px; margin: 0 auto; object-fit: contain; border-radius: var(--border-radius-md); background: #061539; box-shadow: 0 20px 48px rgba(6, 21, 57, 0.18); }}
    .post-cover-placeholder {{
      width: 100%; height: 320px;
      background: linear-gradient(135deg, var(--color-primary-dark) 0%, rgba(228,37,37,0.2) 100%);
      border-radius: var(--border-radius-md);
      display: flex; align-items: center; justify-content: center; font-size: 5rem; opacity: 0.4;
    }}
    .post-content-wrap {{ max-width: 800px; margin: 0 auto; padding: 44px 4% 80px; }}
    .post-content {{ font-size: 1.05rem; line-height: 1.8; color: var(--color-charcoal); }}
    .post-content h2 {{ font-family: var(--font-heading); font-size: 1.6rem; font-weight: 700; color: var(--color-primary-dark); margin: 36px 0 16px; }}
    .post-content h3 {{ font-family: var(--font-heading); font-size: 1.2rem; font-weight: 700; color: var(--color-charcoal); margin: 28px 0 12px; }}
    .post-content p {{ margin-bottom: 20px; }}
    .post-content strong {{ color: var(--color-primary-dark); font-weight: 700; }}
    .post-content ul, .post-content ol {{ margin: 16px 0 20px 24px; }}
    .post-content li {{ margin-bottom: 8px; }}
    .post-content table {{ width: 100%; border-collapse: collapse; margin: 24px 0; border: 1px solid var(--color-border-light); }}
    .post-content th, .post-content td {{ padding: 12px 14px; border: 1px solid var(--color-border-light); text-align: left; font-size: 0.92rem; }}
    .post-content th {{ background: rgba(var(--color-primary-dark-rgb), 0.06); color: var(--color-primary-dark); font-weight: 700; }}
    .back-btn {{
      display: inline-flex; align-items: center; gap: 8px;
      color: var(--color-accent); font-weight: 700; font-size: 0.9rem;
      text-decoration: none; margin-top: 40px; border-top: 1px solid var(--color-border-light); padding-top: 28px;
    }}
    .back-btn:hover {{ gap: 12px; }}
  </style>
</head>
<body>
  <header class="header-nav">
    <div class="logo-container">
      <a href="/">
        <img src="/sanna_logo_new_trans.png" alt="Sanna Innovations Logo" class="logo-img">
      </a>
    </div>
    <button class="nav-toggle" aria-label="Toggle Menu" id="hamburger-menu">
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
      <span class="hamburger-line"></span>
    </button>
    <ul class="nav-menu">
      <li><a href="/" class="nav-link">Home</a></li>
      <li class="nav-item-dropdown">
        <a href="/solutions.html" class="nav-link">Solutions <i class="fa-solid fa-chevron-down" style="font-size:0.65rem;margin-left:3px;"></i></a>
        <ul class="nav-dropdown-menu">
          <li class="nav-dropdown-item"><a href="https://custom-software.sannainnovations.com" target="_blank" rel="noopener noreferrer" class="nav-dropdown-link"><i class="fa-solid fa-code"></i> Custom Software</a></li>
          <li class="nav-dropdown-item"><a href="https://web-development.sannainnovations.com" target="_blank" rel="noopener noreferrer" class="nav-dropdown-link"><i class="fa-solid fa-globe"></i> Web Development</a></li>
          <li class="nav-dropdown-item"><a href="https://web-app.sannainnovations.com" target="_blank" rel="noopener noreferrer" class="nav-dropdown-link"><i class="fa-solid fa-window-maximize"></i> Web Applications</a></li>
          <li class="nav-dropdown-item"><a href="https://mobile-app.sannainnovations.com" target="_blank" rel="noopener noreferrer" class="nav-dropdown-link"><i class="fa-solid fa-mobile-screen-button"></i> Mobile Apps</a></li>
          <li class="nav-dropdown-item"><a href="https://erp.sannainnovations.com" target="_blank" rel="noopener noreferrer" class="nav-dropdown-link"><i class="fa-solid fa-boxes-stacked"></i> ERP Software</a></li>
          <li class="nav-dropdown-item"><a href="https://crm.sannainnovations.com" target="_blank" rel="noopener noreferrer" class="nav-dropdown-link"><i class="fa-solid fa-users-gear"></i> CRM Software</a></li>
          <li class="nav-dropdown-item"><a href="https://graphic-design.sannainnovations.com" target="_blank" rel="noopener noreferrer" class="nav-dropdown-link"><i class="fa-solid fa-pen-nib"></i> Graphic Design</a></li>
        </ul>
      </li>
      <li><a href="/astra.html" class="nav-link">Astra Suite</a></li>
      <li><a href="/hipapa.html" class="nav-link">Hi Papa</a></li>
      <li><a href="/digital.html" class="nav-link">Digital</a></li>
      <li><a href="/lab.html" class="nav-link">Lab</a></li>
      <li><a href="/services.html" class="nav-link">Services</a></li>
      <li><a href="/industries.html" class="nav-link">Industries</a></li>
      <li><a href="/blog.html" class="nav-link active">Blog</a></li>
      <li><a href="/portfolio.html" class="nav-link">Portfolio</a></li>
      <li><a href="/solutions.html#contact" class="nav-cta">Architects</a></li>
    </ul>
  </header>

  <main>
    <section class="post-hero">
      <div class="post-hero-inner">
        <div class="post-breadcrumb">
          <a href="/">Home</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.6rem;"></i>
          <a href="/blog.html">Blog</a>
          <i class="fa-solid fa-chevron-right" style="font-size:0.6rem;"></i>
          <span>{esc(cat)}</span>
        </div>
        <span class="post-category">{esc(cat)}</span>
        <h1 class="post-title">{esc(title)}</h1>
        <div class="post-meta">
          <span><i class="fa-regular fa-calendar"></i> {esc(date_long)}</span>
          <span><i class="fa-regular fa-user"></i> {esc(author)}</span>
          <span><i class="fa-regular fa-clock"></i> {read_mins} min read</span>
        </div>
      </div>
    </section>

    <div class="post-cover">
      {cover_block}
    </div>

    <article class="post-content-wrap">
      <div class="post-content">
        {body_html}
      </div>
      <a href="/blog.html" class="back-btn"><i class="fa-solid fa-arrow-left"></i> Back to All Posts</a>
    </article>
  </main>

  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand animate-in in-view">
          <img src="/sanna_logo_new_trans.png" alt="Sanna Innovations Logo" class="footer-logo">
          <p class="footer-tagline">Sanna Innovations - Delivering Reality...</p>
        </div>
        <div class="footer-col animate-in in-view d1">
          <h4>Ecosystem</h4>
          <ul class="footer-links">
            <li><a href="/solutions.html">Tech Solutions</a></li>
            <li><a href="/astra.html">Astra AI Suite</a></li>
            <li><a href="/hipapa.html">Hi Papa Cloud</a></li>
            <li><a href="/digital.html">Digital Growth</a></li>
          </ul>
        </div>
        <div class="footer-col animate-in in-view d2">
          <h4>Innovation &amp; Operations</h4>
          <ul class="footer-links">
            <li><a href="/lab.html">Innovation Lab</a></li>
            <li><a href="/services.html">Business Services</a></li>
            <li><a href="/industries.html">Industries Served</a></li>
          </ul>
        </div>
        <div class="footer-col animate-in in-view d3">
          <h4>Connect</h4>
          <div class="footer-contact-info">
            <div class="footer-contact-item"><i class="fa-solid fa-envelope"></i><span>connect@sannainnovations.com</span></div>
            <div class="footer-contact-item"><i class="fa-solid fa-phone"></i><span>+91 99727 88225</span></div>
            <div class="footer-contact-item"><i class="fa-solid fa-location-dot"></i><span>1203, 1st A Main Rd, MC Layout, Vijayanagar, Bengaluru, Karnataka 560040</span></div>
          </div>
        </div>
      </div>
      <div class="footer-bottom animate-in in-view">
        <p>&copy; 2026 Sanna Innovations. All Rights Reserved. | <a href="/privacy.html">Privacy Policy</a> | <a href="/terms.html">Terms of Service</a></p>
        <div class="built-badge">BUILT IN INDIA. IMPACTING THE WORLD.</div>
      </div>
    </div>
  </footer>

  <script src="/js/cms-data.js?v=20261231-1"></script>
  <script src="/js/global.js?v=20261219-1"></script>
</body>
</html>
"""


def update_sitemap(blogs: list[dict]) -> None:
    sitemap_path = ROOT / "sitemap.xml"
    text = sitemap_path.read_text("utf-8")
    # Remove any old /blog/*.html blocks so script is idempotent
    text = re.sub(
        r"\s*<url>\s*<loc>https://sannainnovations\.com/blog/[^<]+</loc>.*?</url>",
        "",
        text,
        flags=re.S,
    )
    entries = []
    for p in blogs:
        if p.get("published", True) is False:
            continue
        slug = p["slug"]
        lastmod = (p.get("createdAt") or "2026-12-19")[:10]
        entries.append(
            f"  <url>\n"
            f"    <loc>https://sannainnovations.com/blog/{quote(slug)}.html</loc>\n"
            f"    <lastmod>{lastmod}</lastmod>\n"
            f"    <changefreq>monthly</changefreq>\n"
            f"    <priority>0.7</priority>\n"
            f"  </url>"
        )
    insert_block = "\n" + "\n".join(entries) + "\n</urlset>"
    text = text.replace("</urlset>", insert_block)
    sitemap_path.write_text(text, "utf-8")


def main() -> None:
    seed = load_cms_seed()

    # Preserve existing custom SEO overrides or inquiries in data/sanna_cms_db.json if present
    for json_path in [ROOT / "js" / "cms-data.json", ROOT / "data" / "sanna_cms_db.json"]:
        existing = {}
        if json_path.exists():
            try:
                existing = json.loads(json_path.read_text("utf-8"))
            except Exception:
                existing = {}
        existing.update({
            "seo": seed["seo"],
            "blogs": seed["blogs"],
            "testimonials": seed["testimonials"],
            "caseStudies": seed["caseStudies"],
            "portfolio": seed["portfolio"],
            "pricing": seed["pricing"],
        })
        json_path.write_text(json.dumps(existing, indent=2, ensure_ascii=False) + "\n", "utf-8")

    # 1. index.html proof + blog preview
    index_path = ROOT / "index.html"
    index_html = index_path.read_text("utf-8")
    index_html = replace_between(index_html, "PROOF", render_proof_cards(seed["testimonials"]))
    index_html = replace_between(index_html, "BLOG_PREVIEW", render_blog_preview(seed["blogs"]))
    index_path.write_text(index_html, "utf-8")

    # 2. case-studies.html (removed from public site; skip if absent)
    cs_path = ROOT / "case-studies.html"
    if cs_path.exists():
        cs_html = cs_path.read_text("utf-8")
        cs_filters, cs_cards = render_case_studies(seed["caseStudies"])
        cs_html = replace_between(cs_html, "CASE_STUDIES_FILTERS", cs_filters)
        cs_html = replace_between(cs_html, "CASE_STUDIES", cs_cards)
        cs_path.write_text(cs_html, "utf-8")

    # 3. portfolio.html
    port_path = ROOT / "portfolio.html"
    port_html = port_path.read_text("utf-8")
    port_html = replace_between(port_html, "PORTFOLIO", render_portfolio(seed["portfolio"]))
    port_path.write_text(port_html, "utf-8")

    # 4. blog.html
    blog_path = ROOT / "blog.html"
    blog_html = blog_path.read_text("utf-8")
    blog_filters, blog_cards = render_blog_index(seed["blogs"])
    blog_html = replace_between(blog_html, "BLOG_FILTERS", blog_filters)
    blog_html = replace_between(blog_html, "BLOG_LIST", blog_cards)
    blog_path.write_text(blog_html, "utf-8")

    # 5. Static /blog/<slug>.html pages (remove stale old blog files)
    blog_dir = ROOT / "blog"
    blog_dir.mkdir(exist_ok=True)
    active_files = set()
    for post in seed["blogs"]:
        if post.get("published", True) is False:
            continue
        out_file = blog_dir / f"{post['slug']}.html"
        out_file.write_text(build_static_blog_page(post), "utf-8")
        active_files.add(out_file.name)
    for stale in blog_dir.glob("*.html"):
        if stale.name not in active_files:
            stale.unlink()

    # 6. sitemap.xml
    update_sitemap(seed["blogs"])

    print(
        f"Synced {len(seed['testimonials'])} proofs, {len(seed['caseStudies'])} case studies, "
        f"{len(seed['portfolio'])} portfolio entries, {len(seed['blogs'])} static blog pages."
    )


if __name__ == "__main__":
    main()
