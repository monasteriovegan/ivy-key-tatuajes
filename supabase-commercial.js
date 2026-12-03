const IVY_SUPABASE_URL = "https://mflyxkjbfhibljyvpnyl.supabase.co";
const IVY_PUBLISHABLE_KEY = "sb_publishable_Eg76J5eHpRlTrb7PNX3HKA_343ThKCZ";
const IVY_QUOTE_ENDPOINT = IVY_SUPABASE_URL + "/functions/v1/quote-intake";

function ivyStyleContacts() {
  if (document.getElementById("ivy-supabase-style")) return;
  const style = document.createElement("style");
  style.id = "ivy-supabase-style";
  style.textContent = `
    #ivy-commerce .iq-contact{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:4px 0 2px}
    #ivy-commerce .iq-contact .field{margin:0}
    #ivy-commerce .iq-save-note{margin:0;color:#bfae95;font-size:11px;line-height:1.4}
    #ivy-commerce .iq-save-note.ok{color:#9fd3b5}
    #ivy-commerce .iq-save-note.error{color:#e3a69a}
    #ivy-commerce .ivy-hp{position:absolute!important;left:-10000px!important;width:1px!important;height:1px!important;overflow:hidden!important}
    @media(max-width:620px){#ivy-commerce .iq-contact{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);
}

function ivyEnhanceQuote() {
  const form = document.querySelector("#ic-quote");
  if (!form || form.dataset.supabaseEnhanced === "1") return;
  const pane = form.querySelector('[data-pane="3"]');
  const price = pane?.querySelector(".iq-price");
  const send = form.querySelector("#iq-send");
  if (!pane || !price || !send) return;

  ivyStyleContacts();
  form.dataset.supabaseEnhanced = "1";

  const block = document.createElement("div");
  block.className = "iq-contact";
  block.innerHTML = `
    <label class="field">Tu nombre
      <input name="customer_name" autocomplete="name" maxlength="120" required placeholder="Nombre">
    </label>
    <label class="field">Tu WhatsApp
      <input name="customer_phone" autocomplete="tel" inputmode="tel" maxlength="32" required placeholder="+56 9 ...">
    </label>
    <label class="ivy-hp" aria-hidden="true">Sitio web
      <input name="website" tabindex="-1" autocomplete="off">
    </label>
  `;
  price.before(block);

  const note = document.createElement("p");
  note.className = "iq-save-note";
  note.textContent = "Al abrir WhatsApp guardaremos esta solicitud para que Ivy pueda continuar tu cotización.";
  block.after(note);

  const priorName = localStorage.getItem("ivy_customer_name");
  const priorPhone = localStorage.getItem("ivy_customer_phone");
  if (priorName) form.elements.customer_name.value = priorName;
  if (priorPhone) form.elements.customer_phone.value = priorPhone;

  send.addEventListener("click", (event) => {
    const name = form.elements.customer_name.value.trim();
    const phone = form.elements.customer_phone.value.trim();
    if (name.length < 2 || phone.length < 7) {
      event.preventDefault();
      note.className = "iq-save-note error";
      note.textContent = "Escribe tu nombre y WhatsApp para guardar la cotización antes de continuar.";
      if (name.length < 2) form.elements.customer_name.focus();
      else form.elements.customer_phone.focus();
      return;
    }

    localStorage.setItem("ivy_customer_name", name);
    localStorage.setItem("ivy_customer_phone", phone);

    const payload = {
      customer_name: name,
      customer_phone: phone,
      website: form.elements.website?.value || "",
      design_id: form.elements.design?.value || "custom",
      design_name: document.querySelector("#iq-name")?.textContent?.trim() || "Diseño personalizado",
      body_zone: form.elements.zone?.value || "other",
      size_cm: Number(form.elements.cm?.value || 12),
      technique: form.elements.tech?.value || "black",
      skin_tone: form.elements.tone?.value || null,
      notes: form.elements.notes?.value?.trim() || null,
      simulation_attached: !document.querySelector("#iq-sim")?.hidden,
      source_url: location.href
    };

    note.className = "iq-save-note";
    note.textContent = "Guardando tu solicitud…";

    fetch(IVY_QUOTE_ENDPOINT, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "apikey": IVY_PUBLISHABLE_KEY
      },
      body: JSON.stringify(payload),
      keepalive: true
    }).then(async (response) => {
      if (!response.ok) throw new Error("save_failed");
      note.className = "iq-save-note ok";
      note.textContent = "Solicitud registrada. Continúa la conversación con Ivy por WhatsApp.";
    }).catch(() => {
      note.className = "iq-save-note error";
      note.textContent = "WhatsApp seguirá funcionando. No pudimos registrar esta solicitud automáticamente.";
    });
  });
}

ivyEnhanceQuote();
new MutationObserver(ivyEnhanceQuote).observe(document.body, {childList:true, subtree:true});
