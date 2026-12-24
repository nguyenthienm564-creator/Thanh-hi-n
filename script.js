// ===== SURPRISE BOX =====

const slides = [...document.querySelectorAll('.slide')];
const dots = [...document.querySelectorAll('.dot')];

const prev = document.getElementById('prevBtn');
const next = document.getElementById('nextBtn');

let current = 0;

// ===== ĐẾM LƯỢT TRUY CẬP =====

const key = 'surpriseBoxVisitCount';
const visits = Number(localStorage.getItem(key) || 0) + 1;

localStorage.setItem(key, String(visits));

document.getElementById('visitCount').textContent =
    String(visits).padStart(2, '0');

// ===== CHUYỂN SLIDE =====

function showSlide(index) {
    if (index < 0 || index >= slides.length) return;

    slides.forEach((slide, i) => {
        slide.classList.remove('active');
        dots[i].classList.toggle('active', i === index);
    });

    current = index;
    slides[current].classList.add('active');

    document.getElementById('currentPage').textContent =
        String(index + 1).padStart(2, '0');

    document.getElementById('progressFill').style.width =
        ((index + 1) / slides.length * 100) + '%';

    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;

    next.querySelector('span').textContent =
        index === slides.length - 2 ? 'Kết thúc' : 'Tiếp theo';

    if (index !== 4) {
        audio.pause();
        audioButton(false);
    }
}

prev.addEventListener('click', () => showSlide(current - 1));
next.addEventListener('click', () => showSlide(current + 1));

dots.forEach((dot, i) => {
    dot.addEventListener('click', () => showSlide(i));
});

document.getElementById('brandHome').addEventListener('click', e => {
    e.preventDefault();
    showSlide(0);
});

// ===== ÂM THANH =====

const audio = document.getElementById('giftAudio');
const play = document.getElementById('playAudio');

 function audioButton(playing) {
    play.classList.toggle('playing', playing);

    play.querySelector('.play-icon').textContent =
        playing ? 'Ⅱ' : '▶';

    play.querySelector('.play-text').textContent =
        playing ? 'Tạm dừng' : 'Bắt đầu phát';
}

const video = document.getElementById('giftVideo');

play.addEventListener('click', async () => {
    if (audio.paused) {
        try {
            audio.currentTime = 0;
            video.currentTime = 0;

            await Promise.all([
                audio.play(),
                video.play()
            ]);

            audioButton(true);
        } catch (error) {
            audio.pause();
            video.pause();
            audioButton(false);
        }
    } else {
        audio.pause();
        video.pause();
        audioButton(false);
    }
});

audio.addEventListener('ended', () => {
    video.pause();
    audioButton(false);
});

audio.addEventListener('ended', () => audioButton(false));

audio.addEventListener('error', () => {
    document.getElementById('audioHint').textContent =
        'Chưa có file âm thanh. Thêm assets/your-recording.mp3.';
});

// ===== CÂU HỎI =====

// correctIndex: 0 = A, 1 = B, 2 = C, 3 = D.

const questions = [
    {
        question: 'Chị nghĩ bây giờ chị nên gọi cho em không ?',
        answers: ['đợi ẻm chủ động', 'không', 'khi khác', 'nên'],
        correctIndex: 2
    },
    {
        question: 'Cuốn sổ của bé thành giờ ra sao ?',
        answers: ['Đốt rồi', 'Đã cất', 'Chưa hề tồn tại', 'Cuốn mới'],
        correctIndex: 0
    },
    {
        question: 'Em nghĩ gì về chị ?',
        answers: ['bướng bỉnh, khó hiểu', 'dễ thương, khó ăn, siêng năng', 'tính khí thất thưởng, thú vị, gây nghiện', 'TẤT CẢ'],
        correctIndex: 3
    },
    {
        question: 'Em biết gì về chị ?',
        answers: ['1 ít về tuổi thơ, quá khứ, gia đình', 'lối sống, sinh hoạt trước kia', 'chả biết gì', 'tương đương là 50/50'],
        correctIndex: 3
    },
    {
        question: 'Mối quan hệ chúng ta là gì',
        answers: ['người yêu', 'bạn bè', 'người lạ', 'đã từng'],
        correctIndex: 3
    }
];

let qi = 0;
let score = 0;
let answered = false;

const qText = document.getElementById('questionText');
const answerList = document.getElementById('answerList');

function renderQuestion() {
    const q = questions[qi];
    answered = false;

    document.getElementById('questionNumber').textContent =
        `CÂU ${String(qi + 1).padStart(2, '0')} / 05`;

    document.getElementById('quizProgressText').textContent =
        `${qi}/5`;

    document.getElementById('quizProgress').style.width =
        (qi / 5 * 100) + '%';

    qText.textContent = q.question;

    document.getElementById('quizFeedback').textContent =
        'Chọn một đáp án để tiếp tục.';

    answerList.innerHTML = '';

    q.answers.forEach((answer, i) => {
        const button = document.createElement('button');

        button.className = 'answer';
        button.textContent = answer;

        button.addEventListener('click', () => choose(i));

        answerList.appendChild(button);
    });
}

function choose(selected) {
    if (answered) return;

    answered = true;

    const q = questions[qi];
    const buttons = [...answerList.children];
    const right = selected === q.correctIndex;

    if (right) {
        score++;

        buttons[selected].classList.add('correct');

        document.getElementById('quizFeedback').textContent =
            'Chính xác.';
    } else {
        buttons[selected].classList.add('wrong');
        buttons[q.correctIndex].classList.add('correct');

        document.getElementById('quizFeedback').textContent =
            'Chưa đúng, mình chuyển sang câu tiếp theo he.';
    }

    buttons.forEach(button => {
        button.disabled = true;
    });

    document.getElementById('quizProgressText').textContent =
        `${qi + 1}/5`;

    document.getElementById('quizProgress').style.width =
        ((qi + 1) / 5 * 100) + '%';

    setTimeout(() => {
        qi++;

        if (qi < questions.length) {
            renderQuestion();
        } else {
            finishQuiz();
        }
    }, 950);
}

// ===== HOÀN THÀNH CÂU HỎI =====

function finishQuiz() {
    document.getElementById('quizCard').classList.add('hidden');

    if (score === 5) {
        document.getElementById('secretCard').classList.remove('hidden');
        document.getElementById('lockedCard').classList.add('hidden');
    } else {
        document.getElementById('lockedCard').textContent =
            `chị đã trả lời đúng ${score}/5 câu. Bí mật vẫn đang khóa — cần đúng cả 5 câu cơ.`;
    }
}

// ===== MỞ HỘP QUÀ VÀ BỨC THƯ =====

const giftButton = document.getElementById('secretGiftButton');
const secretLetter = document.getElementById('secretLetter');

giftButton.addEventListener('click', () => {
    giftButton.classList.add('hidden');
    secretLetter.classList.remove('hidden');
});

// ===== KHỞI ĐỘNG =====

renderQuestion();
showSlide(0);
// ===== TẠO TUYẾT RƠI =====

const snowLayer = document.getElementById('snowLayer');

if (snowLayer) {
    for (let i = 0; i < 45; i++) {
        const snow = document.createElement('span');

        snow.className = 'snowflake';

        const size = Math.random() * 3 + 2;

        snow.style.left = Math.random() * 100 + '%';
        snow.style.width = size + 'px';
        snow.style.height = size + 'px';
        snow.style.animationDuration = (Math.random() * 10 + 10) + 's';
        snow.style.animationDelay = (Math.random() * -20) + 's';

        snowLayer.appendChild(snow);
    }
}