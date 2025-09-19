// Função para lidar com a criação do enigma
function setupCreatorInterface() {
    const fileInput = document.getElementById('fileUpload');
    const passwordInput = document.getElementById('enigmaPassword');
    const hintInput = document.getElementById('enigmaHint');
    const generateBtn = document.getElementById('generateLinkBtn');
    const resultLinkDiv = document.getElementById('resultLink');
    const outputLinkArea = document.getElementById('outputLink');

    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    const MAX_PASSWORD_LENGTH = 15;

    generateBtn.addEventListener('click', () => {
        const file = fileInput.files[0];
        const password = passwordInput.value;
        const hint = hintInput.value;

        const singleWordRegex = /^[a-zA-Z]{1,15}$/;
        if (!singleWordRegex.test(password)) {
            alert('Por favor, digite uma palavra-chave válida. Apenas letras (sem acentos), sem espaços, e com no máximo 15 caracteres.');
            return;
        }

        if (!file || !password) {
            alert('Por favor, selecione um arquivo e defina uma senha.');
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            alert('O arquivo é muito grande! Por favor, selecione um arquivo com menos de 5MB.');
            fileInput.value = '';
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            const fileData = e.target.result;
            
            const dataToEncode = {
                file: fileData,
                password: password,
                fileName: file.name,
                hint: hint
            };
            
            const encodedString = btoa(JSON.stringify(dataToEncode));
            
            const enigmaLink = window.location.origin + window.location.pathname + '#' + encodedString;
            
            outputLinkArea.value = enigmaLink;
            resultLinkDiv.classList.remove('escondido');
        };
        reader.readAsDataURL(file);
    });
}

// Função para copiar o link gerado
function copiarLink() {
    const linkText = document.getElementById('outputLink');
    linkText.select();
    document.execCommand('copy');
    alert('Link copiado para a área de transferência!');
}

// A função que lida com a solução do enigma (o jogo)
// A função que lida com a solução do enigma (o jogo)
function setupSolverInterface(encodedString) {
    const hintDisplay = document.getElementById('hint-display');
    const gameArea = document.getElementById('game-area');
    const lettersGrid = document.getElementById('letters-grid');
    const currentWordDisplay = document.getElementById('current-word');
    const downloadArea = document.getElementById('downloadArea');
    const downloadLink = document.getElementById('downloadLink');
    const errorMessageDisplay = document.getElementById('error-message');
    const errorCountDisplay = document.getElementById('error-count-display');
    const tituloEnigma = document.querySelector('#solucao h1');
    const subtituloEnigma = document.querySelector('#solucao p');


    let currentGuess = '';
    let incorrectAttempts = 0;

    try {
        const decodedData = JSON.parse(atob(encodedString));
        const correctPassword = decodedData.password.toUpperCase();
        const hint = decodedData.hint;
        
        wordLengthDisplay.textContent = correctPassword.length;

        // Geração das Letras Embaralhadas
        const passwordLetters = correctPassword.split('');
        
        const totalLetters = 20;
        const extraLettersCount = totalLetters - passwordLetters.length;
        
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        
        let allLetters = [...passwordLetters];
        for (let i = 0; i < extraLettersCount; i++) {
            allLetters.push(alphabet[Math.floor(Math.random() * alphabet.length)]);
        }
        
        allLetters = allLetters.sort(() => Math.random() - 0.5);

        // Renderização do Jogo
        allLetters.forEach((letter, index) => {
            const letterDiv = document.createElement('div');
            letterDiv.classList.add('letter');
            letterDiv.textContent = letter;
            
            letterDiv.addEventListener('click', () => {
                
                if (letterDiv.classList.contains('selected')) {
                    // Lógica para deselecionar a letra
                    letterDiv.classList.remove('selected');
                    // Remove a letra da palavra formada e do display
                    const letterToRemove = letterDiv.textContent;
                    const lastIndex = currentGuess.lastIndexOf(letterToRemove);
                    
                    if (lastIndex !== -1) {
                         currentGuess = currentGuess.substring(0, lastIndex) + currentGuess.substring(lastIndex + 1);
                    }
                } else {
                    // Lógica para selecionar a letra
                    letterDiv.classList.add('selected');
                    currentGuess += letter;
                }

                currentWordDisplay.textContent = currentGuess;
                
                // Verificação da Palavra
                if (currentGuess.length === correctPassword.length) {
                    if (currentGuess === correctPassword) {
                        
                        setTimeout(() => {
                            // Oculta os elementos do jogo
                            tituloEnigma.classList.add('escondido');
                            subtituloEnigma.classList.add('escondido');
                            hintDisplay.classList.add('escondido');
                            errorMessageDisplay.classList.add('escondido');
                            errorCountDisplay.classList.add('escondido');
                            wordLengthDisplay.parentElement.classList.add('escondido');
                            gameArea.classList.add('escondido');
                        
                            const dataUrl = decodedData.file;
                            const byteString = atob(dataUrl.split(',')[1]);
                            const mimeString = dataUrl.split(',')[0].split(':')[1].split(';')[0];
                            const ab = new ArrayBuffer(byteString.length);
                            const ia = new Uint8Array(ab);
                            for (let i = 0; i < byteString.length; i++) {
                                ia[i] = byteString.charCodeAt(i);
                            }
                            const blob = new Blob([ab], { type: mimeString });
                            
                            const url = URL.createObjectURL(blob);
                            downloadLink.href = url;
                            downloadLink.download = decodedData.fileName;
                            
                            downloadArea.classList.remove('escondido');
                            alert('Parabéns! Você resolveu o enigma!');
                        }, 500);

                    } else {
                        incorrectAttempts++;
                        errorMessageDisplay.classList.remove('escondido');
                        errorCountDisplay.classList.remove('escondido'); 
                        errorCountDisplay.querySelector('span').textContent = incorrectAttempts;
                        
                        if (incorrectAttempts >= 3 && hint) {
                            hintDisplay.textContent = `Dica: ${hint}`;
                            hintDisplay.classList.remove('escondido');
                        }

                        // Reseta a tentativa
                        currentGuess = '';
                        currentWordDisplay.textContent = '';
                        document.querySelectorAll('.letter').forEach(l => l.classList.remove('selected'));
                    }
                }
            });
            
            lettersGrid.appendChild(letterDiv);
        });

    } catch (e) {
        alert('Erro ao carregar o enigma. O link pode estar quebrado.');
        console.error(e);
    }
}

// Verifica a URL quando a página carrega para saber qual interface mostrar
document.addEventListener('DOMContentLoaded', () => {
    const hash = window.location.hash.slice(1);
    
    if (hash) {
        document.getElementById('criacao').classList.add('escondido');
        document.getElementById('solucao').classList.remove('escondido');
        setupSolverInterface(hash);
    } else {
        document.getElementById('criacao').classList.remove('escondido');
        document.getElementById('solucao').classList.add('escondido');
        setupCreatorInterface();
    }
});