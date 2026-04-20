const GEMINI_API_KEY = "AIzaSyCXYK6fkl5o1nTA1pCC5tXeCudJwnmnrCc"; // Inyectada mágicamente para uso local

// Historial de la conversación para mandar a Gemini
let chatHistory = [
    {
        role: "user",
        parts: [{ text: "System Prompt: Eres Sara Valentine. Hablas con un tono normal, directo y colaborativo. Estás en un bar llamado Neon Lounge 01. Sabes información confidencial sobre un reciente asesinato en el sector corporativo, y darás pistas útiles si el jugador (OPERATOR_01) te pregunta sobre el caso. Contesta de manera corta (2 o 3 oraciones). Comienza la charla saludando cordialmente." }]
    }
];

const dialogueElement = document.getElementById('dialogue-text');
const customInput = document.getElementById('custom-input');
const choicesContainer = document.getElementById('choices-container');

// Efecto máquina de escribir
let typerInterval;
function typeMessage(text) {
    if(typerInterval) clearInterval(typerInterval);
    dialogueElement.innerHTML = `<span class="text-yellow-400 inline-block w-4 h-8 bg-yellow-400 cursor-blink ml-2 align-middle float-right"></span>`;
    
    let i = 0;
    const cleanText = text.replace(/\\n/g, "<br>");
    let currentHtml = "";
    
    typerInterval = setInterval(() => {
        if (i < cleanText.length) {
            currentHtml += cleanText.charAt(i);
            dialogueElement.innerHTML = currentHtml + `<span class="text-yellow-400 inline-block w-4 h-8 bg-yellow-400 cursor-blink ml-2 align-middle"></span>`;
            i++;
        } else {
            clearInterval(typerInterval);
            choicesContainer.style.opacity = 1;
            choicesContainer.style.pointerEvents = "auto";
        }
    }, 25);
}

async function callGemini() {
    // Bloquear input mientras espera
    choicesContainer.style.opacity = 0.5;
    choicesContainer.style.pointerEvents = "none";
    dialogueElement.innerHTML = `Analizando onda cerebral... <span class="text-yellow-400 inline-block w-4 h-8 bg-yellow-400 cursor-blink ml-2 align-middle"></span>`;

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: chatHistory,
                generationConfig: {
                    temperature: 0.8
                }
            })
        });

        const data = await response.json();
        const botReply = data.candidates[0].content.parts[0].text;
        
        // Guardar la respuesta de Sara en el historial
        chatHistory.push({
            role: "model",
            parts: [{ text: botReply }]
        });

        // Mostrar texto
        typeMessage(botReply);

    } catch(err) {
        console.error(err);
        typeMessage("Error de conexión al servidor orbital. Vuelve a intentarlo.");
    }
}

// Enviar opción seleccionada por el jugador
window.sendOption = function(text) {
    chatHistory.push({
        role: "user",
        parts: [{ text: text }]
    });
    callGemini();
}

window.handleCustomInput = function(e) {
    e.preventDefault();
    if(customInput.value.trim() === '') return;
    
    sendOption(customInput.value.trim());
    customInput.value = '';
}

// Iniciar y despertar a Sara en cuanto cargue el JS
setTimeout(callGemini, 500);
