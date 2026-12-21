// Qori Wasi · interacciones de la página informativa (sin librerías)
{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  // ----- Menú en celular -----
  const menu = $("#menu");
  const menuBtn = $("#menu-btn");
  const cerrarMenu = () => {
    menu.classList.remove("abierto");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Abrir menú");
  };
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const abierto = menu.classList.toggle("abierto");
    menuBtn.setAttribute("aria-expanded", String(abierto));
    menuBtn.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
  });
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", cerrarMenu));
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) cerrarMenu(); });

  // ----- Sombra del encabezado al bajar -----
  const header = $("#header");
  const alBajar = () => header.classList.toggle("con-sombra", scrollY > 8);
  addEventListener("scroll", alBajar, { passive: true });
  alBajar();

  // ----- Sección activa en el menú -----
  const enlaces = [...menu.querySelectorAll('a[href^="#"]:not(.btn)')];
  if ("IntersectionObserver" in window) {
    const marcar = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        enlaces.forEach((a) => a.classList.toggle("activo", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    enlaces.forEach((a) => { const sec = $(a.getAttribute("href")); if (sec) marcar.observe(sec); });
  }

  // ----- Filtro del catálogo por comunidad -----
  const chips = $$(".chip");
  const productos = $$(".producto");
  const vacio = $("#vacio");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filtro = chip.dataset.filtro;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      let visibles = 0;
      productos.forEach((p) => {
        const mostrar = filtro === "Todas" || p.dataset.comunidad === filtro;
        p.hidden = !mostrar;
        if (mostrar) visibles++;
      });
      vacio.hidden = visibles > 0;
    });
  });

  // ----- Descarga del APK: si el archivo aún no está subido, muestra un aviso -----
  const aviso = $("#aviso");
  const cerrarAviso = () => { aviso.hidden = true; };
  $("#aviso-cerrar").addEventListener("click", cerrarAviso);
  aviso.addEventListener("click", (e) => { if (e.target === aviso) cerrarAviso(); });

  $$(".js-apk").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      if (location.protocol === "file:") return; // abierto con doble clic: descarga directa
      e.preventDefault();
      try {
        const r = await fetch(btn.href, { method: "HEAD", cache: "no-store" });
        if (r.ok) { location.href = btn.href; return; }
      } catch (_) { /* sin conexión o bloqueado */ }
      aviso.hidden = false;
      $("#aviso-cerrar").focus();
    });
  });

  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    cerrarMenu();
    cerrarAviso();
  });

  // ----- Botón fijo de descarga en celular -----
  const cta = $("#cta-movil");
  if ("IntersectionObserver" in window) {
    // Se esconde en la portada, en la sección de descarga y en el pie (ahí ya hay botón)
    let pasoPortada = false, enDescarga = false, enPie = false;
    const actualizar = () => cta.classList.toggle("visible", pasoPortada && !enDescarga && !enPie);
    new IntersectionObserver(([en]) => { pasoPortada = !en.isIntersecting; actualizar(); }).observe($("#inicio"));
    new IntersectionObserver(([en]) => { enDescarga = en.isIntersecting; actualizar(); }).observe($("#descargar"));
    new IntersectionObserver(([en]) => { enPie = en.isIntersecting; actualizar(); }).observe($(".pie"));
  }

  // ----- Año del pie -----
  $("#anio").textContent = new Date().getFullYear();
}
