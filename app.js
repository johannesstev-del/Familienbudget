
let buchungen = JSON.parse(localStorage.getItem("buchungen")) || [];
let einnahmen = JSON.parse(localStorage.getItem("einnahmen")) || [];

let fixKategorien = JSON.parse(localStorage.getItem("fixKategorien")) || ["Hauskredit", "Internet und Handy", "Kita", "Haushalt", "Versicherungen"];
let festeBuchungen = JSON.parse(localStorage.getItem("festeBuchungen")) || [];
let fixkostenDetails = JSON.parse(localStorage.getItem("fixkostenDetails")) || {};

let editAusgabeId = null;
let editEinnahmeId = null;
let editFixkostenId = null; 

const heuteObjekt = new Date();
const heute = heuteObjekt.toISOString().split('T')[0]; 
const aktuellerMonat = heute.substring(0, 7); 
const aktuellerTag = heuteObjekt.getDate(); 

document.addEventListener("DOMContentLoaded", () => {
    const filterInput = document.getElementById("monatsFilter");
    if (filterInput) filterInput.value = aktuellerMonat;
    initDateInput("datum");
    initDateInput("einnahmeDatum");
    ladeFixKategorien();
    anzeigen();
    fixkostenVorlagenAnzeigen();
});

function initDateInput(id) {
    const input = document.getElementById(id);
    if (input && !input.value) input.value = heute;
}

function formatDate(dateStr) {
    if (!dateStr) return "-";
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
    return dateStr;
}

function showTab(tabId) {
    document.querySelectorAll(".tab-content").forEach(tab => tab.style.display = "none");
    document.getElementById(tabId).style.display = "block";
    
    if (tabId === 'ausgaben' && !editAusgabeId) document.getElementById("btnAusgabeSpeichern").textContent = "Speichern";
    if (tabId === 'einnahmen' && !editEinnahmeId) document.getElementById("btnEinnahmeSpeichern").textContent = "Speichern";
    if (tabId === 'fixkosten-verwaltung' && !editFixkostenId) document.getElementById("btnFixkostenSpeichern").textContent = "Fixkosten speichern";
    
    if (tabId === 'fixkosten-details') fixkostenDetailsAnzeigen();
    else if (tabId === 'dashboard') anzeigen();
}

function ladeFixKategorien() {
    const select = document.getElementById("fixKategorieSelect");
    if (!select) return;
    select.innerHTML = "";
    fixKategorien.forEach(kat => {
        let opt = document.createElement("option");
        opt.value = kat;
        opt.textContent = kat;
        select.appendChild(opt);
    });
}

function neueKategorieHinzufuegen() {
    const input = document.getElementById("neueKategorieInput");
    const neueKat = input.value.trim();
    if (neueKat === "") return alert("Bitte einen Namen eingeben.");
    if (fixKategorien.includes(neueKat)) return alert("Kategorie existiert bereits.");
    
    fixKategorien.push(neueKat);
    localStorage.setItem("fixKategorien", JSON.stringify(fixKategorien));
    ladeFixKategorien();
    input.value = "";
    alert(`Kategorie "${neueKat}" erfolgreich hinzugefügt! Sie wird im Dashboard angezeigt, sobald du einen Betrag zuweist.`);
}

function buchungBearbeiten(id) {
    const buchung = buchungen.find(b => b.id === id);
    if (!buchung) return;

    document.getElementById("beschreibung").value = buchung.beschreibung;
    document.getElementById("betrag").value = buchung.betrag;
    document.getElementById("datum").value = buchung.datum;
    document.getElementById("kategorie").value = buchung.kategorie;
    
    editAusgabeId = id;
    document.getElementById("btnAusgabeSpeichern").textContent = "Änderung speichern";
    showTab('ausgaben');
}

function ausgabeSpeichern() {
    const beschreibung = document.getElementById("beschreibung").value;
    const betragInput = document.getElementById("betrag").value;
    const kategorie = document.getElementById("kategorie").value;
    const datum = document.getElementById("datum").value;
    const konto = document.getElementById("konto").value;

    if (!beschreibung || !betragInput || !datum) return alert("Bitte alle Felder ausfüllen");

    const betraege = betragInput.trim().split(/\s+/);
    let gesamtBetrag = 0;
    for (let i = 0; i < betraege.length; i++) {
        const einzelBetrag = parseFloat(betraege[i].replace(",", "."));
        if (!isNaN(einzelBetrag)) gesamtBetrag += einzelBetrag;
    }
    if (gesamtBetrag <= 0) return alert("Bitte einen gültigen Betrag eingeben.");

    if (editAusgabeId) {
        let index = buchungen.findIndex(b => b.id === editAusgabeId);
        if (index !== -1) {
            buchungen[index].beschreibung = beschreibung;
            buchungen[index].betrag = gesamtBetrag;
            buchungen[index].kategorie = kategorie;
            buchungen[index].datum = datum;
        }
        editAusgabeId = null;
        document.getElementById("btnAusgabeSpeichern").textContent = "Speichern";
    } else {
        buchungen.unshift({ id: Date.now() + Math.random(), beschreibung, betrag: gesamtBetrag, kategorie, datum, konto });
    }

    saveAndRefresh("buchungen", buchungen);
    document.getElementById("beschreibung").value = "";
    document.getElementById("betrag").value = "";
}

function einnahmeBearbeiten(id) {
    const einnahme = einnahmen.find(e => e.id === id);
    if (!einnahme) return;

    document.getElementById("einnahmeBeschreibung").value = einnahme.beschreibung;
    document.getElementById("einnahmeBetrag").value = einnahme.betrag;
    document.getElementById("einnahmeDatum").value = einnahme.datum;
    
    editEinnahmeId = id;
    document.getElementById("btnEinnahmeSpeichern").textContent = "Änderung speichern";
    showTab('einnahmen');
}

function einnahmeSpeichern() {
    const beschreibung = document.getElementById("einnahmeBeschreibung").value;
    const betrag = parseFloat(document.getElementById("einnahmeBetrag").value);
    const datum = document.getElementById("einnahmeDatum").value;
    const konto = document.getElementById("einnahmeKonto").value;

    if (!beschreibung || !betrag || !datum) return alert("Bitte alle Felder ausfüllen");

    if (editEinnahmeId) {
        let index = einnahmen.findIndex(e => e.id === editEinnahmeId);
        if (index !== -1) {
            einnahmen[index].beschreibung = beschreibung;
            einnahmen[index].betrag = betrag;
            einnahmen[index].datum = datum;
        }
        editEinnahmeId = null;
        document.getElementById("btnEinnahmeSpeichern").textContent = "Speichern";
    } else {
        einnahmen.unshift({ id: Date.now() + Math.random(), beschreibung, betrag, datum, konto });
    }

    saveAndRefresh("einnahmen", einnahmen);
    document.getElementById("einnahmeBeschreibung").value = "";
    document.getElementById("einnahmeBetrag").value = "";
}

function fixkostenBearbeiten(id) {
    const fixkosten = festeBuchungen.find(f => f.id === id);
    if (!fixkosten) return;

    document.getElementById("fixBeschreibung").value = fixkosten.beschreibung;
    document.getElementById("fixTag").value = fixkosten.tag;
    document.getElementById("fixBetrag").value = fixkosten.betrag;
    document.getElementById("fixKategorieSelect").value = fixkosten.kategorie;
    
    editFixkostenId = id;
    document.getElementById("btnFixkostenSpeichern").textContent = "Änderung speichern";
    showTab('fixkosten-verwaltung');
}

function fixkostenVorlageSpeichern() {
    const beschreibung = document.getElementById("fixBeschreibung").value;
    const tag = parseInt(document.getElementById("fixTag").value);
    const betrag = parseFloat(document.getElementById("fixBetrag").value);
    const kategorie = document.getElementById("fixKategorieSelect").value;

    if (!beschreibung || !betrag || isNaN(tag) || tag < 1 || tag > 31) {
        return alert("Bitte alle Felder korrekt ausfüllen (Tag zwischen 1 und 31)!");
    }

    if (editFixkostenId) {
        let index = festeBuchungen.findIndex(f => f.id === editFixkostenId);
        if (index !== -1) {
            const alteBeschreibung = festeBuchungen[index].beschreibung;
            if (alteBeschreibung !== beschreibung && fixkostenDetails[alteBeschreibung]) {
                fixkostenDetails[beschreibung] = fixkostenDetails[alteBeschreibung];
                delete fixkostenDetails[alteBeschreibung];
                localStorage.setItem("fixkostenDetails", JSON.stringify(fixkostenDetails));
            }

            festeBuchungen[index].beschreibung = beschreibung;
            festeBuchungen[index].tag = tag;
            festeBuchungen[index].betrag = betrag;
            festeBuchungen[index].kategorie = kategorie;
        }
        editFixkostenId = null;
        document.getElementById("btnFixkostenSpeichern").textContent = "Fixkosten speichern";
    } else {
        festeBuchungen.push({ id: Date.now() + Math.random(), beschreibung, tag, betrag, kategorie });
    }

    localStorage.setItem("festeBuchungen", JSON.stringify(festeBuchungen));
    fixkostenVorlagenAnzeigen();
    anzeigen(); 
    
    document.getElementById("fixBeschreibung").value = "";
    document.getElementById("fixTag").value = "";
    document.getElementById("fixBetrag").value = "";
}

function fixkostenVorlageLoeschen(id) {
    if (!confirm("Diesen Fixkosten-Posten wirklich löschen?")) return;
    const geloescht = festeBuchungen.find(e => e.id === id);
    if (geloescht && fixkostenDetails[geloescht.beschreibung]) {
        delete fixkostenDetails[geloescht.beschreibung];
        localStorage.setItem("fixkostenDetails", JSON.stringify(fixkostenDetails));
    }
    festeBuchungen = festeBuchungen.filter(e => e.id !== id);
    localStorage.setItem("festeBuchungen", JSON.stringify(festeBuchungen));
    fixkostenVorlagenAnzeigen();
    anzeigen(); 
}

// NEU: Darstellung der Fixkosten in Grau/Fett
function fixkostenVorlagenAnzeigen() {
    const fliste = document.getElementById("fixkostenListe");
    if (!fliste) return;
    fliste.innerHTML = "";
    
    let sortierteFixkosten = [...festeBuchungen].sort((a, b) => a.tag - b.tag);
    
    sortierteFixkosten.forEach(e => {
        // Logik: Ist der Abbuchungstag im aktuellen Monat schon erreicht?
        let abgebucht = e.tag <= aktuellerTag;
        let liClass = abgebucht ? "fix-abgebucht" : "fix-kommend";
        let farbeTag = abgebucht ? "#94a3b8" : "#e74c3c";
        
        let li = document.createElement("li");
        li.className = liClass;
        li.innerHTML = `
            <div><strong>${e.beschreibung}</strong> <span style="color:${farbeTag}">(am ${e.tag}.)</span> - ${e.betrag.toFixed(2)} € <br><small>Kategorie: ${e.kategorie}</small></div>
            <div class="action-buttons">
                <button class="edit-btn" onclick="fixkostenBearbeiten(${e.id})">✏️</button>
                <button class="delete-btn" onclick="fixkostenVorlageLoeschen(${e.id})">🗑️</button>
            </div>
        `;
        fliste.appendChild(li);
    });
}

function fixkostenDetailSpeichern() {
    const beschreibung = document.getElementById("detailFixkostenSelect").value;
    const notiz = document.getElementById("detailNotiz").value;
    if (!beschreibung || !notiz) return alert("Bitte ausfüllen.");
    fixkostenDetails[beschreibung] = { notiz };
    localStorage.setItem("fixkostenDetails", JSON.stringify(fixkostenDetails));
    fixkostenDetailsAnzeigen();
    alert("Zusammensetzung gespeichert!");
    document.getElementById("detailNotiz").value = "";
}

function fixkostenDetailsAnzeigen() {
    const select = document.getElementById("detailFixkostenSelect");
    const dListe = document.getElementById("detailsListe");
    if (!select || !dListe) return;

    select.innerHTML = "";
    festeBuchungen.forEach(e => { let opt = document.createElement("option"); opt.value = e.beschreibung; opt.textContent = e.beschreibung; select.appendChild(opt); });
    dListe.innerHTML = "";
    festeBuchungen.forEach(f => {
        const detail = fixkostenDetails[f.beschreibung];
        if (detail) {
            let li = document.createElement("li"); li.style.flexDirection = "column"; li.style.alignItems = "flex-start";
            li.innerHTML = `<div style="width:100%; display:flex; justify-content:space-between; border-bottom:1px solid #eee; padding-bottom:5px;"><span>📋 <strong>${f.beschreibung}</strong></span><span>Gesamt: ${f.betrag.toFixed(2)} €</span></div><div style="font-size:13px; color:#555; padding-top:5px;">${detail.notiz.replace(/\n/g, "<br>")}</div>`;
            dListe.appendChild(li);
        }
    });
}

function getVormonat(jahrMonatString) {
    let [jahr, monat] = jahrMonatString.split("-").map(Number);
    if (--monat === 0) { monat = 12; jahr--; }
    return `${jahr}-${String(monat).padStart(2, '0')}`;
}

function anzeigen() {
    const filterMonat = document.getElementById("monatsFilter").value;
    let aktuelleBuchungen = buchungen.filter(e => (e.datum ? e.datum.substring(0, 7) : "") === filterMonat);
    let aktuelleEinnahmen = einnahmen.filter(e => (e.datum ? e.datum.substring(0, 7) : "") === filterMonat);
    let datenGeaendert = false;

    if (aktuelleEinnahmen.length === 0) {
        let vormonatEinnahmen = einnahmen.filter(e => (e.datum ? e.datum.substring(0, 7) : "") === getVormonat(filterMonat));
        if (vormonatEinnahmen.length > 0) {
            vormonatEinnahmen.forEach(e => einnahmen.unshift({ id: Date.now() + Math.random(), beschreibung: e.beschreibung, betrag: e.betrag, datum: `${filterMonat}-01`, konto: e.konto || "Gemeinschaftskonto" }));
            datenGeaendert = true;
        }
    }

    if (datenGeaendert) {
        localStorage.setItem("einnahmen", JSON.stringify(einnahmen));
        aktuelleEinnahmen = einnahmen.filter(e => (e.datum ? e.datum.substring(0, 7) : "") === filterMonat);
    }

    let katSummen = {};
    const baseKategorien = ["Lebensmittel", "Amazon/Paypal", "Kleidung", "Drogerie", "Baumarkt/Hund", "Auto", "Haushalt", "Umbuchungen/Bargeld"];
    baseKategorien.forEach(k => katSummen[k] = 0);
    fixKategorien.forEach(k => { if(katSummen[k] === undefined) katSummen[k] = 0; });

    let optionaleAusgaben = 0;
    let fixAbgebucht = 0;
    let fixAusstehend = 0;

    festeBuchungen.forEach(f => {
        let t = parseInt(f.tag) || 1;
        
        if (katSummen[f.kategorie] !== undefined) katSummen[f.kategorie] += f.betrag;
        else katSummen[f.kategorie] = f.betrag;

        if (filterMonat === aktuellerMonat) {
            if (t <= aktuellerTag) fixAbgebucht += f.betrag;
            else fixAusstehend += f.betrag;
        } else if (filterMonat < aktuellerMonat) {
            fixAbgebucht += f.betrag; 
        } else {
            fixAusstehend += f.betrag; 
        }
    });

    const liste = document.getElementById("liste"); if (liste) liste.innerHTML = "";
    
    aktuelleBuchungen.forEach(e => {
        let istFixkostenVorlage = festeBuchungen.some(f => f.beschreibung === e.beschreibung);
        if (istFixkostenVorlage) return; 

        optionaleAusgaben += e.betrag;
        
        if (katSummen[e.kategorie] !== undefined) katSummen[e.kategorie] += e.betrag;
        else katSummen[e.kategorie] = e.betrag; 

        let istZukuenftig = e.datum && e.datum.substring(0, 7) === aktuellerMonat && parseInt(e.datum.substring(8, 10)) > aktuellerTag;
        let li = document.createElement("li"); if (istZukuenftig) li.className = "zukuenftig-ausgegraut";
        
        li.innerHTML = `
            <div>${formatDate(e.datum)} | <strong>${e.beschreibung}</strong> - ${e.betrag.toFixed(2)} € <small>(${e.kategorie})</small></div>
            <div class="action-buttons">
                <button class="edit-btn" onclick="buchungBearbeiten(${e.id})">✏️</button>
                <button class="delete-btn" onclick="buchungLoeschen(${e.id})">🗑️</button>
            </div>
        `;
        if (liste) liste.appendChild(li);
    });

    const einnahmenListe = document.getElementById("einnahmenListe"); if (einnahmenListe) einnahmenListe.innerHTML = "";
    let einnahmenSumme = 0;
    aktuelleEinnahmen.forEach(e => {
        einnahmenSumme += e.betrag;
        let li = document.createElement("li"); 
        
        li.innerHTML = `
            <div>${formatDate(e.datum)} | <strong>${e.beschreibung}</strong> - ${e.betrag.toFixed(2)} €</div>
            <div class="action-buttons">
                <button class="edit-btn" onclick="einnahmeBearbeiten(${e.id})">✏️</button>
                <button class="delete-btn" onclick="einnahmeLoeschen(${e.id})">🗑️</button>
            </div>
        `;
        if (einnahmenListe) einnahmenListe.appendChild(li);
    });

    let ausgabenSumme = optionaleAusgaben + fixAbgebucht + fixAusstehend;
    
    document.getElementById("summe").textContent = ausgabenSumme.toFixed(2) + " €";
    document.getElementById("einnahmenSumme").textContent = einnahmenSumme.toFixed(2) + " €";
    const saldoField = document.getElementById("saldo"), saldo = einnahmenSumme - ausgabenSumme;
    saldoField.textContent = saldo.toFixed(2) + " €"; 
    saldoField.parentElement.style.borderColor = saldo >= 0 ? "#2ecc71" : "#e74c3c";

    let fixGesamt = fixAbgebucht + fixAusstehend;
    let radarProzent = fixGesamt > 0 ? Math.round((fixAbgebucht / fixGesamt) * 100) : 0;

    const abgebuchtText = document.getElementById("fixAbgebuchtText");
    const ausstehendText = document.getElementById("fixAusstehendText");
    const radarBar = document.getElementById("radarBarFill");

    if(abgebuchtText) abgebuchtText.textContent = fixAbgebucht.toFixed(2) + " € abgebucht";
    if(ausstehendText) ausstehendText.textContent = fixAusstehend.toFixed(2) + " € kommend";
    if(radarBar) radarBar.style.width = radarProzent + "%";

    const katContainer = document.getElementById("kategorieVerteilung");
    if (katContainer) {
        katContainer.innerHTML = "";
        for (let kat in katSummen) {
            const summeDerKat = katSummen[kat];
            if (summeDerKat > 0 || ausgabenSumme === 0) {
                const prozent = ausgabenSumme > 0 ? Math.round((summeDerKat / ausgabenSumme) * 100) : 0;
                let katRow = document.createElement("div"); katRow.className = "kategorie-balken-row";
                katRow.innerHTML = `<div class="kat-label-info"><span><strong>${kat}</strong></span><span>${summeDerKat.toFixed(2)} € (${prozent}%)</span></div><div class="balken-hintergrund"><div class="balken-fuehlung" style="width: ${prozent}%"></div></div>`;
                katContainer.appendChild(katRow);
            }
        }
    }

    aktualisiereDiagramm(einnahmenSumme, fixAbgebucht, fixAusstehend, optionaleAusgaben);
}

function aktualisiereDiagramm(einnahmen, fixAbgebucht, fixAusstehend, optionaleAusgaben) {
    const chartContainer = document.getElementById("budgetChartContainer");
    if (!chartContainer) return;

    if (einnahmen === 0) {
        chartContainer.innerHTML = `<div style="padding: 50px; color: #94a3b8; font-style: italic; text-align: center;">Bitte Einnahmen eintragen, um das Diagramm zu generieren.</div>`;
        return;
    }

    let fixGesamt = fixAbgebucht + fixAusstehend;
    let restBudget = einnahmen - (fixGesamt + optionaleAusgaben);
    if (restBudget < 0) restBudget = 0; 

    const data = [
        { value: fixAbgebucht, color: '#e74c3c' },      
        { value: fixAusstehend, color: '#94a3b8' },     
        { value: optionaleAusgaben, color: '#3498db' }, 
        { value: restBudget, color: '#2ecc71' }         
    ];

    const size = 320;
    const cx = size / 2;
    const cy = size / 2;
    const radius = 150;
    const innerRadius = 85; 
    const textRadius = 118; 

    let svgHTML = `<svg width="100%" height="auto" viewBox="0 0 ${size} ${size}" style="max-width: 320px; overflow: visible;">`;
    let cumulativePercent = 0;

    data.forEach(slice => {
        if (slice.value <= 0) return;
        const percent = slice.value / einnahmen;
        
        if (percent >= 0.999) {
            svgHTML += `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${slice.color}" />`;
        } else {
            const startX = cx + radius * Math.cos(2 * Math.PI * cumulativePercent - Math.PI / 2);
            const startY = cy + radius * Math.sin(2 * Math.PI * cumulativePercent - Math.PI / 2);
            cumulativePercent += percent;
            const endX = cx + radius * Math.cos(2 * Math.PI * cumulativePercent - Math.PI / 2);
            const endY = cy + radius * Math.sin(2 * Math.PI * cumulativePercent - Math.PI / 2);
            const largeArcFlag = percent > 0.5 ? 1 : 0;
            svgHTML += `<path d="M ${cx} ${cy} L ${startX} ${startY} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY} Z" fill="${slice.color}" stroke="#fff" stroke-width="2" />`;
        }

        if (percent > 0.04) {
            const textPercent = cumulativePercent - (percent / 2);
            const textX = cx + textRadius * Math.cos(2 * Math.PI * textPercent - Math.PI / 2);
            const textY = cy + textRadius * Math.sin(2 * Math.PI * textPercent - Math.PI / 2);
            svgHTML += `<text x="${textX}" y="${textY}" fill="white" font-size="12" font-weight="bold" text-anchor="middle" dominant-baseline="central">${Math.round(slice.value)} €</text>`;
        }
    });

    svgHTML += `<circle cx="${cx}" cy="${cy}" r="${innerRadius}" fill="white" />`;
    
    // NEU: Platzierung der Texte im Kreiszentrum (Monatspool, Betrag, Fixkosten-Summe)
    svgHTML += `<text x="${cx}" y="${cy - 20}" fill="#94a3b8" font-size="12" font-weight="bold" text-anchor="middle" dominant-baseline="central">Monatspool</text>`;
    svgHTML += `<text x="${cx}" y="${cy + 2}" fill="#2c3e50" font-size="22" font-weight="bold" text-anchor="middle" dominant-baseline="central">${einnahmen.toFixed(2)} €</text>`;
    svgHTML += `<text x="${cx}" y="${cy + 25}" fill="#e74c3c" font-size="13" font-weight="bold" text-anchor="middle" dominant-baseline="central">Fix: ${fixGesamt.toFixed(2)} €</text>`;

    svgHTML += `</svg>`;
    chartContainer.innerHTML = svgHTML;
}

function buchungLoeschen(id) { if (confirm("Diese Buchung wirklich löschen?")) { buchungen = buchungen.filter(e => e.id !== id); saveAndRefresh("buchungen", buchungen); } }
function einnahmeLoeschen(id) { if (confirm("Diese Einnahme wirklich löschen?")) { einnahmen = einnahmen.filter(e => e.id !== id); saveAndRefresh("einnahmen", einnahmen); } }
function saveAndRefresh(key, data) { localStorage.setItem(key, JSON.stringify(data)); anzeigen(); }