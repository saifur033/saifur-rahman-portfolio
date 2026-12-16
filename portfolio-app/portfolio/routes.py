from flask import Blueprint, render_template, request, abort, send_from_directory, current_app
import re, time
from .db import get_db
from . import profile as resume
from .utils import json_load, public_media_path, sanitize_profile
bp=Blueprint("public",__name__)
KINDS=["club","activity","project","publication","certificate","crest","gallery","skill","career","category","block"]
ROOMS = {
    "about": ("About & Career", "পরিচিতি ও ক্যারিয়ার"),
    "projects": ("Projects & Innovation", "প্রজেক্ট ও উদ্ভাবন"),
    "publications": ("Publications", "গবেষণা"),
    "outreach": ("Partnerships & Outreach", "ক্লাব ও আউটরিচ"),
    "certificates": ("Certificates", "সার্টিফিকেট"),
    "trophies": ("Trophy Room", "অর্জন"),
    "gallery": ("Event Gallery", "ইভেন্ট গ্যালারি"),
    "contact": ("Contact", "যোগাযোগ"),
}
CONTACT_RECENT={}
MAX_PER_IP=5
WINDOW=3600
@bp.route("/contact",methods=["POST"])
def contact():
    """Server-side contact handler: validates, blocks simple spam, stores the message."""
    ip=request.remote_addr or "unknown"; now=time.time()
    recent=[t for t in CONTACT_RECENT.get(ip,[]) if now-t<WINDOW]
    CONTACT_RECENT[ip]=recent
    if len(recent)>=MAX_PER_IP:
        return {"ok":False,"error":"Too many messages from this connection. Please try again later."},429
    form=request.form
    name=(form.get("name") or "").strip(); email=(form.get("email") or "").strip(); body=(form.get("message") or "").strip()
    honeypot=(form.get("website_hp") or "").strip()
    try: elapsed=now-float(form.get("ts") or 0)
    except ValueError: elapsed=0
    error=None
    if honeypot or elapsed<3: error="Message not accepted."
    elif not (1<=len(name)<=120): error="Please provide your name (1-120 characters)."
    elif not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+",email): error="Please provide a valid email address."
    elif not (1<=len(body)<=3000): error="Please write a message (1-3000 characters)."
    if error:
        return {"ok":False,"error":error},400
    db=get_db()
    db.execute("INSERT INTO messages(name,email,body) VALUES(?,?,?)",(name,email,body)); db.commit()
    recent.append(now); CONTACT_RECENT[ip]=recent
    return {"ok":True,"message":"Thank you. Your message has been received."}
def get_items(kind, published=True):
    sql="SELECT * FROM content WHERE kind=?"; args=[kind]
    if published: sql+=" AND status='published'"
    sql+=" ORDER BY sort_order ASC,id DESC"
    return [dict(r, data=json_load(r["data"])) for r in get_db().execute(sql,args).fetchall()]
def profile_data():
    row=get_db().execute("SELECT data FROM profile WHERE id=1").fetchone()
    data=json_load(row[0] if row else "{}")
    public = sanitize_profile(data)
    for field in ("email", "phone", "location_address", "cv_filename"):
        public.pop(field, None)
    defaults = dict(name="Saifur Rahman", role=resume.jobs[0][1], company=resume.jobs[0][2],
                    tagline=resume.summary, about=resume.impact, degree=resume.education,
                    linkedin=resume.linkedin, github=resume.github)
    return {**defaults, **{k: v for k, v in public.items() if v}}
@bp.app_context_processor
def inject_globals():
    return {"profile":profile_data(),"get_items":get_items,"current_lang":"en","portfolio_rooms":ROOMS}
@bp.route("/")
def home():
    return render_portfolio()


@bp.route("/sitemap.xml")
def sitemap():
    import os
    from flask import Response
    from markupsafe import escape
    origin = os.getenv("PORTFOLIO_ORIGIN", "").rstrip("/")
    if not origin:
        abort(404)
    rooms = "".join(f"<url><loc>{escape(origin)}/rooms/{key}</loc></url>" for key in ROOMS)
    return Response('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                    f'<url><loc>{escape(origin)}/</loc></url>{rooms}</urlset>',
                    mimetype="application/xml")

@bp.route("/rooms/<room_id>")
def room(room_id):
    if room_id not in ROOMS:
        abort(404)
    return render_portfolio(room_id)

def render_portfolio(room_id=None):
    import os
    lang = "en"
    data={k:get_items(k) for k in ["club","activity","project","publication","certificate","crest","gallery","skill","career","category","block"]}
    for kind, entries in resume.room_defaults().items():
        if kind in ("activity", "certificate", "gallery", "crest"):
            slugs = {item["slug"] for item in get_items(kind, published=False)}
            data[kind].extend(item for item in entries if item["slug"] not in slugs)
        elif not data.get(kind):
            data[kind] = entries
    evidence = {item["slug"]: item["data"]["image_filename"]
                for kind in ("certificate", "gallery")
                for item in data[kind] if item["data"].get("image_filename")}
    for kind in ("campus", "leadership", "crest", "activity"):
        for item in data[kind]:
            if item["slug"] in evidence:
                item["data"].setdefault("image_filename", evidence[item["slug"]])
    data["club"] = [c for c in data["club"] if "ewu robotics" not in c["title"].lower()]
    clubs_by_id={str(club["id"]):club["title"] for club in data["club"]}
    for event in data["gallery"]:
        club_id=str(event["data"].get("club_id",""))
        event["data"]["gallery_category"]=event["data"].get("category") or clubs_by_id.get(club_id,"Events")
    data["gallery_categories"]=list(dict.fromkeys(event["data"]["gallery_category"] for event in data["gallery"]))
    # Distinct clubs are counted from records, not joined activity rows.
    data["counts"]={"clubs":len(data["club"]),"meetings":sum(1 for x in data["activity"] if x["data"].get("type")=="Meeting"),"events":len(data["activity"]),"projects":len(data["project"]),"publications":len(data["publication"]),"certificates":len(data["certificate"]),"crests":len(data["crest"])}
    return render_template("home.html", data=data, lang=lang, room_id=room_id, cv=resume, origin=os.getenv("PORTFOLIO_ORIGIN", "").rstrip("/"))
@bp.route("/clubs/<slug>")
def club_detail(slug):
    club=next((x for x in get_items("club") if x["slug"]==slug),None)
    if slug in ("ewu-robotics", "ewu-robotics-club"):
        from flask import redirect
        return redirect("/rooms/about#leadership")
    if not club: abort(404)
    activities=[x for x in get_items("activity") if str(x["data"].get("club_id",""))==str(club["id"])]
    crests=[x for x in get_items("crest") if str(x["data"].get("club_id",""))==str(club["id"])]
    return render_template("detail.html", item=club, related=activities, crests=crests, heading="Club")
@bp.route("/media/<filename>")
def media(filename): return public_media_path(filename)
@bp.route("/cv")
def cv():
    p=profile_data(); fn=p.get("cv_filename")
    if not fn: abort(404)
    return send_from_directory(current_app.config["MEDIA_DIR"],fn,as_attachment=True,download_name="Saifur-Rahman-CV.pdf")
@bp.route("/health")
def health(): return {"status":"ok"}
