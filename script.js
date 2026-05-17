let termekek = [];
let aktívKategória = "mind";
let kosar = [];

fetch('https://fakestoreapi.com/products')
    .then(r => r.json())
    .then(data => {
        termekek = data;
        kategoriaKeszit(termekek);
        megjelenit(termekek);
    });

function kategoriaKeszit(termekek) {
    const kategoriak = ["mind", ...new Set(termekek.map(t => t.category))];
    const div = document.getElementById("kategoriak");
    kategoriak.forEach(kat => {
        const btn = document.createElement("button");
        btn.textContent = kat === "mind" ? "Mind" : kat;
        btn.className = "kat-btn";
        btn.addEventListener("click", () => { aktívKategória = kat; szur(); });
        div.appendChild(btn);
    });
}

function szur() {
    document.querySelectorAll(".kat-btn").forEach(b => {
        b.classList.toggle("aktiv", b.textContent.toLowerCase() === aktívKategória);
    });
    const beirt = document.getElementById("search").value.toLowerCase();
    const szurt = termekek.filter(t =>
        (aktívKategória === "mind" || t.category === aktívKategória) &&
        t.title.toLowerCase().includes(beirt)
    );
    megjelenit(szurt);
}

function megjelenit(lista) {
    document.getElementById("container").innerHTML = "";
    lista.forEach(t => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <img src="${t.image}" alt="${t.title}">
            <p>${t.title}</p>
            <h5>${t.price}$</h5>
            <button onclick="kosarbaRak(${t.id})">Kosárba</button>
        `;
        document.getElementById("container").appendChild(div);
    });
}

function kosarbaRak(id) {
    const termek = termekek.find(t => t.id === id);
    const meglevo = kosar.find(t => t.id === id);
    if (meglevo) meglevo.db++;
    else kosar.push({ ...termek, db: 1 });
    kosarFrissit();
}

function dbValtoztat(id, delta) {
    const t = kosar.find(t => t.id === id);
    if (!t) return;
    t.db += delta;
    if (t.db <= 0) kosar = kosar.filter(t => t.id !== id);
    kosarFrissit();
}

function kosarFrissit() {
    const osszes = kosar.reduce((s, t) => s + t.db, 0);
    const badge = document.getElementById("kosar-db");
    badge.textContent = osszes;
    badge.style.display = osszes > 0 ? "flex" : "none";

    const lista = document.getElementById("kosar-lista");
    if (kosar.length === 0) {
        lista.innerHTML = `<div class="kosar-ures">A kosár üres 🛒</div>`;
    } else {
        lista.innerHTML = kosar.map(t => `
            <div class="kosar-item">
                <img src="${t.image}" alt="${t.title}">
                <div class="kosar-item-info">
                    <span class="kosar-item-nev">${t.title}</span>
                    <span class="kosar-item-ar">${(t.price * t.db).toFixed(2)} $</span>
                    <div class="kosar-item-db-ctrl">
                        <button class="db-btn" onclick="dbValtoztat(${t.id}, -1)">−</button>
                        <span>${t.db} db</span>
                        <button class="db-btn" onclick="dbValtoztat(${t.id}, 1)">+</button>
                    </div>
                </div>
            </div>
        `).join("");
    }

    const osszeg = kosar.reduce((s, t) => s + t.price * t.db, 0);
    document.getElementById("kosar-osszeg").innerHTML = `Összesen: <strong>${osszeg.toFixed(2)} $</strong>`;
}

function toggleKosar() {
    document.getElementById("kosar-panel").classList.toggle("nyitva");
    document.getElementById("kosar-overlay").classList.toggle("nyitva");
}

document.getElementById("search").addEventListener("input", szur);
kosarFrissit();
