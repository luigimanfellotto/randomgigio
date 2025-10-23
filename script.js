document.addEventListener('DOMContentLoaded', () => {
    // 1. Riferimenti agli elementi HTML
    const minInput = document.getElementById('minValore');
    const maxInput = document.getElementById('maxValore');
    const esclusioniInput = document.getElementById('esclusioni');
    const generaBtn = document.getElementById('generaBtn');
    const risultatoDisplay = document.getElementById('numeroCasuale');
    const erroreDisplay = document.getElementById('messaggioErrore');
    const resetBtn = document.getElementById('resetBtn'); 
    const toggleEsclusioniBtn = document.getElementById('toggleEsclusioniBtn');
    const esclusioniContainer = document.getElementById('esclusioniContainer'); 
    // NUOVO: Riferimento al suono
    const bingSound = document.getElementById('bingSound');

    // Costante per la durata dell'animazione in millisecondi (5 secondi)
    const DURATA_ANIMAZIONE = 5000; 
    let animazioneInterval = null; // Variabile per tenere traccia dell'intervallo

    function mostraErrore(messaggio) {
        erroreDisplay.textContent = messaggio;
        risultatoDisplay.textContent = 'ERRORE';
        risultatoDisplay.style.color = '#dc3545';
        generaBtn.disabled = false; // Riabilita il bottone in caso di errore
    }

    function pulisciErrore() {
        erroreDisplay.textContent = '';
        risultatoDisplay.style.color = '#28a745';
    }

    // Funzione che genera solo un numero casuale all'interno dell'intervallo valido
    function generaNumeroSingolo(min, max, numeriEsclusi) {
        // Costruisce l'Array di numeri candidati
        const candidati = [];
        for (let i = min; i <= max; i++) {
            if (!numeriEsclusi.has(i)) {
                candidati.push(i);
            }
        }
        
        if (candidati.length === 0) {
            return null; // Nessun candidato disponibile
        }

        const indiceCasuale = Math.floor(Math.random() * candidati.length);
        return candidati[indiceCasuale];
    }
    
    // NUOVA FUNZIONE: Lancia l'animazione di estrazione
    function avviaAnimazione(numeroFinale, min, max, numeriEsclusi) {
        generaBtn.disabled = true; // Disabilita il bottone durante l'animazione
        let tempoInizio = Date.now();
        
        // Funzione per mostrare un numero casuale veloce
        const aggiornaDisplay = () => {
            const tempoTrascorso = Date.now() - tempoInizio;
            
            // Logica di decelerazione
            // Nei primi 4 secondi, la velocità rallenta gradualmente
            let ritardoMax = 500; // Ritardo massimo (all'avvicinarsi della fine)
            let ritardoMin = 50;  // Ritardo minimo (all'inizio)
            
            // Calcola il fattore di rallentamento (da 0 a 1)
            let fattoreRallentamento = Math.min(1, tempoTrascorso / (DURATA_ANIMAZIONE - 1000)); 
            
            // Calcola il ritardo basato sul rallentamento
            let ritardo = ritardoMin + (ritardoMax - ritardoMin) * fattoreRallentamento;
            
            // Sceglie un numero a caso dall'intervallo (senza esclusioni per l'effetto rapido)
            let numeroIntermedio = Math.floor(Math.random() * (max - min + 1)) + min;
            risultatoDisplay.textContent = numeroIntermedio;

            if (tempoTrascorso < DURATA_ANIMAZIONE) {
                // Continua l'animazione con il ritardo calcolato
                animazioneInterval = setTimeout(aggiornaDisplay, ritardo);
            } else {
                // STOP: L'animazione è finita
                clearInterval(animazioneInterval);
                risultatoDisplay.textContent = numeroFinale; // Imposta il numero finale
                generaBtn.disabled = false; // Riabilita il bottone
                
                // Riproduci il suono
                bingSound.currentTime = 0; // Riporta l'audio all'inizio in caso di ri-click veloce
                bingSound.play();
            }
        };

        // Avvia la prima iterazione
        aggiornaDisplay();
    }


    // Funzione principale modificata per innescare l'animazione
    function generaNumeroCasuale() {
        if (generaBtn.disabled) return; // Impedisce il doppio click

        pulisciErrore();

        let min = parseInt(minInput.value);
        let max = parseInt(maxInput.value);
        
        const esclusioniTesto = esclusioniInput.value.trim(); 
        const numeriEsclusi = new Set(
            esclusioniTesto
                .split(',')
                .map(s => parseInt(s.trim()))
                .filter(n => !isNaN(n))
        );

        if (isNaN(min) || isNaN(max) || min < 1) {
            return mostraErrore('Errore: Inserisci Valori Min/Max validi (numeri naturali >= 1).');
        }
        if (min > max) {
            return mostraErrore('Errore: Il Valore Minimo non può superare il Massimo.');
        }

        // 1. Calcola il numero finale
        const numeroFinale = generaNumeroSingolo(min, max, numeriEsclusi);

        if (numeroFinale === null) {
            return mostraErrore('Attenzione: Tutti i numeri nell\'intervallo sono stati esclusi!');
        }

        // 2. Avvia l'animazione che si concluderà con il numeroFinale
        avviaAnimazione(numeroFinale, min, max, numeriEsclusi);
    }
    
    // FUNZIONE RESET (Invariata)
    function resetCampi() {
        // ... (Logica di reset)
        minInput.value = 1;
        maxInput.value = 23;
        esclusioniInput.value = ''; 
        risultatoDisplay.textContent = '--';
        pulisciErrore();
        if (!esclusioniContainer.classList.contains('hidden')) {
            esclusioniContainer.classList.add('hidden');
        }
    }

    // FUNZIONE TOGGLE (Invariata)
    function toggleEsclusioni() {
        esclusioniContainer.classList.toggle('hidden');
    }

    // Impostazione Iniziale: Nascondi il contenitore delle esclusioni all'avvio
    esclusioniContainer.classList.add('hidden');
    
    // Aggiunge gli ascoltatori di eventi
    generaBtn.addEventListener('click', generaNumeroCasuale);
    resetBtn.addEventListener('click', resetCampi);
    toggleEsclusioniBtn.addEventListener('click', toggleEsclusioni);
});