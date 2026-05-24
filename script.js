document.addEventListener("DOMContentLoaded", () => {
    const griglia = document.getElementById("griglia-fumetti");
    const modal = document.getElementById("modal-dettagli");
    const modalBody = modal.querySelector(".modal-body");
    const closeButton = modal.querySelector(".close-button");

    async function caricaFumetti() {
        try {
            const response = await fetch("data-inediti.json");
            const fumetti = await response.json();

            griglia.innerHTML = "";

            fumetti.forEach(fumetto => {
                const keyPosseduto = `tex-inediti-${fumetto.numero}-posseduto`;
                const keyStatoCensura = `tex-inediti-${fumetto.numero}-censura`;
                
                const salvatoPosseduto = localStorage.getItem(keyPosseduto);
                const isPosseduto = salvatoPosseduto !== null ? (salvatoPosseduto === "true") : fumetto.posseduto;

                const card = document.createElement("div");
                card.classList.add("card");
                if (isPosseduto) card.classList.add("posseduto-card");

                const badgeClass = isPosseduto ? "posseduto" : "mancante";
                const badgeText = isPosseduto ? "Posseduto" : "Mancante";

                card.innerHTML = `
                    <img src="${fumetto.copertina}" alt="Copertina Tex n. ${fumetto.numero}">
                    <div class="card-info">
                        <h3>N. ${fumetto.numero} - ${fumetto.titolo}</h3>
                        <div class="badge ${badgeClass}" style="margin-top: 0.5rem;">${badgeText}</div>
                    </div>
                `;

                card.addEventListener("click", () => {
                    modal.scrollTop = 0;
    modalBody.scrollTop = 0;
    const modalContent = modal.querySelector(".modal-content");
    if (modalContent) modalContent.scrollTop = 0;

    apriDettagli(fumetto, keyPosseduto, keyStatoCensura);
});

                griglia.appendChild(card);
            });

        } catch (error) {
            console.error("Errore:", error);
            griglia.innerHTML = `<p style="grid-column: 1/-1; text-align: center;">Impossibile caricare i fumetti.</p>`;
        }
    }

    function apriDettagli(fumetto, keyPosseduto, keyStatoCensura) {
    const keyStatoRilegatura = `tex-inediti-${fumetto.numero}-rilegatura`;
    const keyStatoPrezzo = `tex-inediti-${fumetto.numero}-prezzo`;
    const keyStatoBollino = `tex-inediti-${fumetto.numero}-bollino`;
    const keyStatoAutorizzazione = `tex-inediti-${fumetto.numero}-autorizzazione`;
    
    const keyStatoPagina135 = `tex-inediti-${fumetto.numero}-pagina135`;
    const keyStatoHardcover = `tex-inediti-${fumetto.numero}-hardcover`;
    let statoHardcover = localStorage.getItem(keyStatoHardcover) || "";
    const isNumero3 = String(fumetto.numero) === "3";

    const salvatoPosseduto = localStorage.getItem(keyPosseduto);
    const isPosseduto = salvatoPosseduto !== null ? (salvatoPosseduto === "true") : fumetto.posseduto;
    
    let statoCensura = localStorage.getItem(keyStatoCensura) || "";
    let statoRilegatura = localStorage.getItem(keyStatoRilegatura) || "";
    let statoPrezzo = localStorage.getItem(keyStatoPrezzo) || "";
    let statoBollino = localStorage.getItem(keyStatoBollino) || "";
    let statoAutorizzazione = localStorage.getItem(keyStatoAutorizzazione) || "";
    let statoPagina135 = localStorage.getItem(keyStatoPagina135) || "";

    const isNumero1 = String(fumetto.numero) === "1";
    const caratteristicheSuccessive = statoCensura === "Censurato" || 
                                     statoRilegatura === "In brossura" || 
                                     statoAutorizzazione === "Aut. 2926" || 
                                     statoAutorizzazione === "Aut. 5926";

    if (isNumero1) {
        if (isPosseduto) {
            if (caratteristicheSuccessive) {
                statoPagina135 = "Con Purtroppo";
                localStorage.setItem(keyStatoPagina135, "Con Purtroppo");
            }
        } else {
            statoPagina135 = "";
            localStorage.removeItem(keyStatoPagina135);
        }
    }

    const erroreStampaAttivo = isNumero1 && statoPagina135 === "Senza Purtroppo";

    if (isPosseduto && erroreStampaAttivo) {
        statoCensura = "Non Censurato";
        statoRilegatura = "Spillato";
        statoAutorizzazione = "Aut. 478";
        
        localStorage.setItem(keyStatoCensura, "Non Censurato");
        localStorage.setItem(keyStatoRilegatura, "Spillato");
        localStorage.setItem(keyStatoAutorizzazione, "Aut. 478");
    }

    const rilegaturaBloccata = !erroreStampaAttivo && fumetto.ha_censura && (statoCensura === "Censurato" || statoCensura === "In parte censurato");
    
    if (isPosseduto && !erroreStampaAttivo) {
        if (rilegaturaBloccata) {
            statoRilegatura = "Spillato";
            localStorage.setItem(keyStatoRilegatura, "Spillato");
        } else if (!fumetto.ha_censura || statoCensura === "Non Censurato" || statoCensura === "") {
            if (statoRilegatura === "Spillato" && !localStorage.getItem(`${keyStatoRilegatura}-manuale`)) {
                statoRilegatura = "";
                localStorage.removeItem(keyStatoRilegatura);
            }
        }
    }

    const badgeClass = isPosseduto ? "posseduto" : "mancante";
    const badgeText = isPosseduto ? "Posseduto" : "Mancante";
    const descrizioneText = fumetto.descrizione || "Nessuna descrizione disponibile.";

    let pagina135HTML = "";
    if (isNumero1) {
        const pagina135Disabilitata = !isPosseduto || caratteristicheSuccessive;
        
        pagina135HTML = `
            <div class="specifiche-colonna">
                <div class="censura-header">
                    <strong>Pagina 135</strong>
                    <span class="info-icon" title="Variante di stampa del primo numero">ⓘ</span>
                </div>
                <div class="censura-options">
                    <label class="checkbox-container text-censura ${pagina135Disabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="pagina135-checkbox" value="Con Purtroppo" 
                            ${statoPagina135 === "Con Purtroppo" ? "checked" : ""} ${pagina135Disabilitata ? "disabled" : ""}>
                        Con "Purtroppo"
                    </label>
                    <label class="checkbox-container text-censura ${pagina135Disabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="pagina135-checkbox" value="Senza Purtroppo" 
                            ${statoPagina135 === "Senza Purtroppo" ? "checked" : ""} ${pagina135Disabilitata ? "disabled" : ""}>
                        Senza "Purtroppo"
                    </label>
                </div>
            </div>
        `;
    }
    let hardcoverHTML = "";
    if (isNumero3) {
        const hardcoverDisabilitato = !isPosseduto;
        hardcoverHTML = `
            <div class="specifiche-colonna">
                <div class="censura-header">
                    <strong>Hardcover</strong>
                    <span class="info-icon" title="Variante cartonata del terzo numero">ⓘ</span>
                </div>
                <div class="censura-options">
                    <label class="checkbox-container text-censura ${hardcoverDisabilitato ? 'disabilitato' : ''}">
                        <input type="checkbox" class="hardcover-checkbox" value="Hardcover" 
                            ${statoHardcover === "Hardcover" ? "checked" : ""} ${hardcoverDisabilitato ? "disabled" : ""}>
                        Hardcover
                    </label>
                    <label class="checkbox-container text-censura ${hardcoverDisabilitato ? 'disabilitato' : ''}">
                        <input type="checkbox" class="hardcover-checkbox" value="Normale" 
                            ${statoHardcover === "Normale" ? "checked" : ""} ${hardcoverDisabilitato ? "disabled" : ""}>
                        Normale
                    </label>
                </div>
            </div>
        `;
    }

    let censuraHTML = "";
    if (fumetto.ha_censura) {
        const censuraDisabilitata = !isPosseduto || erroreStampaAttivo;
        censuraHTML = `
            <div class="specifiche-colonna">
                <div class="censura-header">
                    <strong>Censura</strong>
                    <span class="info-icon" title="Informazioni sulla censura (Disponibili a breve)">ⓘ</span>
                </div>
                <div class="censura-options">
                    <label class="checkbox-container text-censura ${censuraDisabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="censura-checkbox" value="Censurato" 
                            ${statoCensura === "Censurato" ? "checked" : ""} ${censuraDisabilitata ? "disabled" : ""}>
                        Censurato
                    </label>
                    <label class="checkbox-container text-censura ${censuraDisabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="censura-checkbox" value="Non Censurato" 
                            ${statoCensura === "Non Censurato" ? "checked" : ""} ${censuraDisabilitata ? "disabled" : ""}>
                        Non censurato
                    </label>
                    <label class="checkbox-container text-censura ${censuraDisabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="censura-checkbox" value="In parte censurato" 
                            ${statoCensura === "In parte censurato" ? "checked" : ""} ${censuraDisabilitata ? "disabled" : ""}>
                        In parte censurato
                    </label>
                </div>
            </div>
        `;
    }

    let rilegaturaHTML = "";
    if (fumetto.ha_rilegatura) {
        const infoRilegaturaDisabilitata = !isPosseduto || rilegaturaBloccata || erroreStampaAttivo;
        rilegaturaHTML = `
            <div class="specifiche-colonna">
                <div class="censura-header">
                    <strong>Rilegatura</strong>
                    <span class="info-icon" title="Informazioni sulla rilegatura (Disponibili a breve)">ⓘ</span>
                </div>
                <div class="censura-options">
                    <label class="checkbox-container text-censura ${infoRilegaturaDisabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="rilegatura-checkbox" value="Spillato" 
                            ${statoRilegatura === "Spillato" ? "checked" : ""} ${infoRilegaturaDisabilitata ? "disabled" : ""}>
                        Spillato
                    </label>
                    <label class="checkbox-container text-censura ${infoRilegaturaDisabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="rilegatura-checkbox" value="In brossura" 
                            ${statoRilegatura === "In brossura" ? "checked" : ""} ${infoRilegaturaDisabilitata ? "disabled" : ""}>
                        In brossura
                    </label>
                </div>
            </div>
        `;
    }

    let prezzoHTML = "";
    if (fumetto.ha_prezzo) {
        prezzoHTML = `
            <div class="specifiche-colonna">
                <div class="censura-header">
                    <strong>Prezzo</strong>
                    <span class="info-icon" title="Informazioni sui prezzi dell'epoca (Disponibili a breve)">ⓘ</span>
                </div>
                <div class="censura-options">
                    <label class="checkbox-container text-censura ${!isPosseduto ? 'disabilitato' : ''}">
                        <input type="checkbox" class="prezzo-checkbox" value="200 Lire" 
                            ${statoPrezzo === "200 Lire" ? "checked" : ""} ${!isPosseduto ? "disabled" : ""}>
                        200 Lire
                    </label>
                    <label class="checkbox-container text-censura ${!isPosseduto ? 'disabilitato' : ''}">
                        <input type="checkbox" class="prezzo-checkbox" value="250 Lire" 
                            ${statoPrezzo === "250 Lire" ? "checked" : ""} ${!isPosseduto ? "disabled" : ""}>
                        250 Lire
                    </label>
                    <label class="checkbox-container text-censura ${!isPosseduto ? 'disabilitato' : ''}">
                        <input type="checkbox" class="prezzo-checkbox" value="350 Lire" 
                            ${statoPrezzo === "350 Lire" ? "checked" : ""} ${!isPosseduto ? "disabled" : ""}>
                        350 Lire
                    </label>
                    <label class="checkbox-container text-censura ${!isPosseduto ? 'disabilitato' : ''}">
                        <input type="checkbox" class="prezzo-checkbox" value="400 Lire" 
                            ${statoPrezzo === "400 Lire" ? "checked" : ""} ${!isPosseduto ? "disabled" : ""}>
                        400 Lire
                    </label>
                </div>
            </div>
        `;
    }

    let bollinoHTML = "";
    if (fumetto.ha_bollino) {
        bollinoHTML = `
            <div class="specifiche-colonna">
                <div class="censura-header">
                    <strong>Bollino</strong>
                    <span class="info-icon" title="Informazioni sui bollini (Disponibili a breve)">ⓘ</span>
                </div>
                <div class="censura-options">
                    <label class="checkbox-container text-censura ${!isPosseduto ? 'disabilitato' : ''}">
                        <input type="checkbox" class="bollino-checkbox" value="Bianco" 
                            ${statoBollino === "Bianco" ? "checked" : ""} ${!isPosseduto ? "disabled" : ""}>
                        Bianco
                    </label>
                    <label class="checkbox-container text-censura ${!isPosseduto ? 'disabilitato' : ''}">
                        <input type="checkbox" class="bollino-checkbox" value="Argentato" 
                            ${statoBollino === "Argentato" ? "checked" : ""} ${!isPosseduto ? "disabled" : ""}>
                        Argentato
                    </label>
                    <label class="checkbox-container text-censura ${!isPosseduto ? 'disabilitato' : ''}">
                        <input type="checkbox" class="bollino-checkbox" value="Bollino Sovrapprezzo" 
                            ${statoBollino === "Bollino Sovrapprezzo" ? "checked" : ""} ${!isPosseduto ? "disabled" : ""}>
                        Bollino Sovrapprezzo
                    </label>
                </div>
            </div>
        `;
    }

    let autorizzazioneHTML = "";
    if (fumetto.ha_autorizzazione) {
        const autorizzazioneDisabilitata = !isPosseduto || erroreStampaAttivo;
        autorizzazioneHTML = `
            <div class="specifiche-colonna">
                <div class="censura-header">
                    <strong>Autorizzazione</strong>
                    <span class="info-icon" title="Informazioni sulle autorizzazioni storiche (Disponibili a breve)">ⓘ</span>
                </div>
                <div class="censura-options">
                    <label class="checkbox-container text-censura ${autorizzazioneDisabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="autorizzazione-checkbox" value="Aut. 478" 
                            ${statoAutorizzazione === "Aut. 478" ? "checked" : ""} ${autorizzazioneDisabilitata ? "disabled" : ""}>
                        Aut. 478
                    </label>
                    <label class="checkbox-container text-censura ${autorizzazioneDisabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="autorizzazione-checkbox" value="Aut. 5926" 
                            ${statoAutorizzazione === "Aut. 5926" ? "checked" : ""} ${autorizzazioneDisabilitata ? "disabled" : ""}>
                        Aut. 5926
                    </label>
                    <label class="checkbox-container text-censura ${autorizzazioneDisabilitata ? 'disabilitato' : ''}">
                        <input type="checkbox" class="autorizzazione-checkbox" value="Aut. 2926" 
                            ${statoAutorizzazione === "Aut. 2926" ? "checked" : ""} ${autorizzazioneDisabilitata ? "disabled" : ""}>
                        Aut. 2926
                    </label>
                </div>
            </div>
        `;
    }

    let bloccoSpecificheHTML = "";
    if (isNumero1 || fumetto.ha_censura || fumetto.ha_rilegatura || fumetto.ha_prezzo || fumetto.ha_bollino || fumetto.ha_autorizzazione) {
        bloccoSpecificheHTML = `
            <div class="specifiche-wrapper">
                ${censuraHTML}
                ${rilegaturaHTML}
                ${prezzoHTML}
                ${bollinoHTML}
                ${autorizzazioneHTML}
                ${pagina135HTML}
                ${hardcoverHTML}
            </div>
        `;
    }

    modalBody.innerHTML = `
        <h2>N. ${fumetto.numero} - ${fumetto.titolo}</h2>
        <div class="modal-grid">
            <img src="${fumetto.copertina}" alt="Copertina Intera">
            <div class="modal-info">
                <p><strong>Uscita:</strong> ${fumetto.data}</p>
                <p class="trama"><em>${descrizioneText}</em></p>
            </div>
            
            ${bloccoSpecificheHTML}
            
            <div class="action-zone">
                <span class="badge ${badgeClass}">${badgeText}</span>
                <label class="checkbox-container">
                    <input type="checkbox" ${isPosseduto ? "checked" : ""} class="modal-checkbox">
                    Posseduto
                </label>
            </div>
        </div>
    `;

    const checkboxPosseduto = modalBody.querySelector(".modal-checkbox");
    const elencoPagina135 = modalBody.querySelectorAll(".pagina135-checkbox");
    const elencoHardcover = modalBody.querySelectorAll(".hardcover-checkbox");
    const elencoCensura = modalBody.querySelectorAll(".censura-checkbox");
    const elencoRilegatura = modalBody.querySelectorAll(".rilegatura-checkbox");
    const elencoPrezzo = modalBody.querySelectorAll(".prezzo-checkbox");
    const elencoBollino = modalBody.querySelectorAll(".bollino-checkbox");
    const elencoAutorizzazione = modalBody.querySelectorAll(".autorizzazione-checkbox");

    checkboxPosseduto.addEventListener("change", (e) => {
        const checked = e.target.checked;
        localStorage.setItem(keyPosseduto, checked);
        
        if (!checked) {
            localStorage.removeItem(keyStatoPagina135);
            localStorage.removeItem(keyStatoHardcover);
            localStorage.removeItem(keyStatoCensura);
            localStorage.removeItem(keyStatoRilegatura);
            localStorage.removeItem(`${keyStatoRilegatura}-manuale`);
            localStorage.removeItem(keyStatoPrezzo);
            localStorage.removeItem(keyStatoBollino);
            localStorage.removeItem(keyStatoAutorizzazione);
        }
        
        apriDettagli(fumetto, keyPosseduto, keyStatoCensura);
        caricaFumetti(); 
    });

    if (elencoPagina135.length > 0) {
        elencoPagina135.forEach(cb => {
            cb.addEventListener("change", (e) => {
                if (e.target.checked) {
                    elencoPagina135.forEach(x => { if (x !== e.target) x.checked = false; });
                    localStorage.setItem(keyStatoPagina135, e.target.value);
                } else {
                    localStorage.removeItem(keyStatoPagina135);
                    localStorage.removeItem(keyStatoCensura);
                    localStorage.removeItem(keyStatoRilegatura);
                    localStorage.removeItem(keyStatoAutorizzazione);
                }
                apriDettagli(fumetto, keyPosseduto, keyStatoCensura);
                caricaFumetti(); 
            });
        });
    }

    if (elencoHardcover.length > 0) {
        elencoHardcover.forEach(cb => {
            cb.addEventListener("change", (e) => {
                if (e.target.checked) {
                    elencoHardcover.forEach(x => { if (x !== e.target) x.checked = false; });
                    localStorage.setItem(keyStatoHardcover, e.target.value);
                } else {
                    localStorage.removeItem(keyStatoHardcover);
                }
                apriDettagli(fumetto, keyPosseduto, keyStatoCensura);
                caricaFumetti(); 
            });
        });
    }

    if (elencoCensura.length > 0) {
        elencoCensura.forEach(cb => {
            cb.addEventListener("change", (e) => {
                if (e.target.checked) {
                    elencoCensura.forEach(x => { if (x !== e.target) x.checked = false; });
                    localStorage.setItem(keyStatoCensura, e.target.value);
                } else {
                    localStorage.removeItem(keyStatoCensura);
                    localStorage.removeItem(keyStatoRilegatura);
                    localStorage.removeItem(`${keyStatoRilegatura}-manuale`);
                    localStorage.removeItem(keyStatoPagina135);
                }
                apriDettagli(fumetto, keyPosseduto, keyStatoCensura);
                caricaFumetti(); 
            });
        });
    }

    if (elencoRilegatura.length > 0) {
        elencoRilegatura.forEach(cb => {
            cb.addEventListener("change", (e) => {
                if (e.target.checked) {
                    elencoRilegatura.forEach(x => { if (x !== e.target) x.checked = false; });
                    localStorage.setItem(keyStatoRilegatura, e.target.value);
                    localStorage.setItem(`${keyStatoRilegatura}-manuale`, "true");
                } else {
                    localStorage.removeItem(keyStatoRilegatura);
                    localStorage.removeItem(`${keyStatoRilegatura}-manuale`);
                }
                caricaFumetti(); 
            });
        });
    }

    if (elencoPrezzo.length > 0) {
        elencoPrezzo.forEach(cb => {
            cb.addEventListener("change", (e) => {
                if (e.target.checked) {
                    elencoPrezzo.forEach(x => { if (x !== e.target) x.checked = false; });
                    localStorage.setItem(keyStatoPrezzo, e.target.value);
                } else {
                    localStorage.removeItem(keyStatoPrezzo);
                }
                caricaFumetti(); 
            });
        });
    }

    if (elencoBollino.length > 0) {
        elencoBollino.forEach(cb => {
            cb.addEventListener("change", (e) => {
                if (e.target.checked) {
                    elencoBollino.forEach(x => { if (x !== e.target) x.checked = false; });
                    localStorage.setItem(keyStatoBollino, e.target.value);
                } else {
                    localStorage.removeItem(keyStatoBollino);
                }
                caricaFumetti(); 
            });
        });
    }

    if (elencoAutorizzazione.length > 0) {
        elencoAutorizzazione.forEach(cb => {
            cb.addEventListener("change", (e) => {
                if (e.target.checked) {
                    elencoAutorizzazione.forEach(x => { if (x !== e.target) x.checked = false; });
                    localStorage.setItem(keyStatoAutorizzazione, e.target.value);
                } else {
                    localStorage.removeItem(keyStatoAutorizzazione);
                }
                caricaFumetti(); 
            });
        });
    }

    document.body.classList.add("modal-aperta");
    modal.style.display = "flex";
}

    closeButton.addEventListener("click", () => { 
        modal.style.display = "none"; 
        document.body.classList.remove("modal-aperta");
        modal.scrollTop = 0;
        const modalContent = modal.querySelector(".modal-content");
        if (modalContent) modalContent.scrollTop = 0;
        modalBody.scrollTop = 0;
    });
    
    window.addEventListener("click", (e) => { 
        if (e.target === modal) {
            modal.style.display = "none"; 
            document.body.classList.remove("modal-aperta");
            modal.scrollTop = 0;
            const modalContent = modal.querySelector(".modal-content");
            if (modalContent) modalContent.scrollTop = 0;
            modalBody.scrollTop = 0;
        } 
    });

    caricaFumetti();
});