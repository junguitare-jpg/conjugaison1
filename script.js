const database = [
    {
        id: 1, verb: 'aller', tense: '直説法現在', subject: 'Je',
        sentence: 'Je ___ souvent au cinéma UGC le matin.',
        answer: 'vais', dummies: ['vas', 'va', 'allons']
    },
    {
        id: 2, verb: 'aller', tense: '直説法半過去', subject: 'Nous',
        sentence: 'Avant, nous ___ à Tokyo en bus de nuit.',
        answer: 'allions', dummies: ['alliez', 'allait', 'allaient']
    }
];

const displayVerb = document.getElementById('display-verb');
const displayTense = document.getElementById('display-tense');
const displaySentence = document.getElementById('display-sentence');
const answerArea = document.getElementById('answer-area');
const feedbackArea = document.getElementById('feedback-area');
const feedbackResult = document.getElementById('feedback-result');
const modeRadios = document.getElementsByName('answer-mode');
const btnAudio = document.getElementById('btn-audio');

let currentIndex = 0;
let currentQuestion = null;

function loadQuestion(index) {
    currentIndex = index;
    currentQuestion = database[currentIndex];
    
    displayVerb.textContent = currentQuestion.verb;
    displayTense.textContent = currentQuestion.tense;
    displaySentence.innerHTML = currentQuestion.sentence.replace('___', '<span class="blank">______</span>');
    
    feedbackArea.classList.add('hidden');
    
    const mode = document.querySelector('input[name="answer-mode"]:checked').value;
    setupAnswerArea(mode);
}

function setupAnswerArea(mode) {
    answerArea.innerHTML = ''; 
    
    if (mode === 'choice') {
        const choices = [currentQuestion.answer, ...currentQuestion.dummies];
        choices.sort(() => Math.random() - 0.5);
        
        choices.forEach(choice => {
            const btn = document.createElement('button');
            btn.textContent = choice;
            btn.onclick = () => checkAnswer(choice);
            answerArea.appendChild(btn);
        });
    } else {
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = '答えを入力...';
        input.className = 'text-input';
        
        const btn = document.createElement('button');
        btn.textContent = '解答する';
        btn.onclick = () => checkAnswer(input.value.trim());
        
        answerArea.appendChild(input);
        answerArea.appendChild(btn);
    }
}

function checkAnswer(userAnswer) {
    const isCorrect = (userAnswer === currentQuestion.answer);
    
    feedbackArea.classList.remove('hidden');
    if (isCorrect) {
        feedbackResult.textContent = '正解！🎉';
        feedbackResult.style.color = '#a6e3a1'; 
    } else {
        feedbackResult.textContent = `ざんねん！正解は「${currentQuestion.answer}」です。`;
        feedbackResult.style.color = '#f38ba8'; 
    }
    
    displaySentence.innerHTML = currentQuestion.sentence.replace('___', `<span style="color:#a6e3a1; font-weight:bold;">${currentQuestion.answer}</span>`);
}

// 次の問題へ進むボタン（今回はお試し2問なので、交互に切り替わるようにしています）
document.getElementById('btn-next').addEventListener('click', () => {
    let nextIndex = currentIndex + 1;
    if (nextIndex >= database.length) {
        nextIndex = 0; 
    }
    loadQuestion(nextIndex);
});

btnAudio.addEventListener('click', async () => {
    btnAudio.disabled = true;
    btnAudio.textContent = '⏳ 音声準備中...';
    
    const textToRead = currentQuestion.sentence.replace('___', currentQuestion.answer);
    
    try {
        const response = await fetch('/api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: textToRead })
        });
        
        const data = await response.json();
        
        if (data.audioContent) {
            const audio = new Audio("data:audio/mp3;base64," + data.audioContent);
            audio.play();
        }
    } catch (error) {
        alert('音声の取得に失敗しました。');
    } finally {
        btnAudio.disabled = false;
        btnAudio.textContent = '🔊 音声ヒント';
    }
});

modeRadios.forEach(radio => {
    radio.addEventListener('change', () => loadQuestion(currentIndex));
});

loadQuestion(0);