#!/usr/bin/env python3
"""Mecmûa: src/ → site/ (tek sayfa)."""
import os,shutil
D=os.path.dirname(os.path.abspath(__file__))
rd=lambda p:open(os.path.join(D,p),encoding="utf-8").read()
out=os.path.join(D,"site");os.makedirs(out,exist_ok=True)
h=rd("src/shell.html")
h=h.replace("/*__CSS__*/",rd("src/palette.css")+"\n"+rd("src/app.css")+rd("src/bugun.css"))
h=h.replace("/*__CONFIG__*/",rd("src/firebase-config.js")+"\n"+rd("src/google-config.js"))
app=rd("src/app.js").replace("/*__BUGUN__*/",rd("src/bugun.js")).replace("/*__ESITLE__*/",rd("src/esitle.js")).replace("/*__ODAK__*/",rd("src/odak.js")).replace("/*__ARA__*/",rd("src/ara.js")).replace("/*__DEVAM__*/",rd("src/devam.js")).replace("/*__KAYDIR__*/",rd("src/kaydir.js")).replace("/*__AKTAR__*/",rd("src/aktar.js")).replace("/*__GOOGLE__*/",rd("src/google.js")).replace("/*__HESAP__*/",rd("src/hesap.js")).replace("/*__OLCEK__*/",rd("src/olcek.js")).replace("/*__OKUMA__*/",rd("src/okuma.js"))
h=h.replace("/*__JS__*/",app.replace("</script","<\\/script"))
open(os.path.join(out,"index.html"),"w",encoding="utf-8").write(h)
shutil.copy(os.path.join(D,"src/icon.svg"),os.path.join(out,"icon.svg"))
open(os.path.join(out,"robots.txt"),"w").write("User-agent: *\nDisallow: /\n")
print("site/index.html",len(h))

# Service worker: sürüm damgasıyla site/sw.js
import time as _t
open("site/sw.js","w",encoding="utf-8").write(open("src/sw.js",encoding="utf-8").read().replace("/*__SURUM__*/",_t.strftime("%Y%m%d%H%M%S")))
print("site/sw.js")
