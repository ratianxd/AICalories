let pendingImageDataUrl = null; 

const messagesEl      = document.getElementById('chat-messages');
const inputEl         = document.getElementById('chat-input');
const sendBtn         = document.getElementById('send-btn');
const cameraBtn       = document.getElementById('camera-btn');
const fileInput       = document.getElementById('file-input');
const previewWrapper  = document.getElementById('image-preview-wrapper');
const previewThumb    = document.getElementById('image-preview-thumb');
const removeImageBtn  = document.getElementById('remove-image-btn');

function getAIResponse(userText, hasImage) {
  if (hasImage && !userText.trim()) {
    const imageResponses = [
      "Based on what I can see, this looks like a balanced plate with protein, vegetables, and carbs. My estimate: ~480 calories. The greens are a great source of vitamins A and C, and the protein will keep you feeling full.",
      "This meal looks nutritious! It appears to be a grain-based bowl with toppings. My estimate: ~520 calories. Good source of complex carbohydrates and dietary fiber.",
      "Nice food choice! This looks like a hearty portion. My estimate: ~610 calories. I notice a good mix of macronutrients — protein, healthy fats, and carbs are all well represented.",
    ];
    return imageResponses[Math.floor(Math.random() * imageResponses.length)];
  }

  const lower = userText.toLowerCase();

  if (lower.includes('big mac') || lower.includes('bigmac'))
    return "A McDonald's Big Mac contains approximately 550 calories — 30g fat, 45g carbs, 25g protein. Add medium fries for another ~320 calories.";
  if (lower.includes('pizza'))
    return "A standard cheese pizza slice is 285–350 calories. Pepperoni adds about 50 more. Thin crust saves 50–80 calories per slice compared to regular crust.";
  if (lower.includes('avocado toast'))
    return "Avocado toast is typically 280–360 calories (one slice of bread + half an avocado). Add a poached egg for ~70 more calories and an excellent protein boost.";
  if (lower.includes('salad'))
    return "A plain green salad is just 15–30 calories. The danger is in the dressing — a Caesar salad with dressing averages 350–470 calories. Grilled chicken salads with light dressing sit around 300–420 calories.";
  if (lower.includes('banana'))
    return "A medium banana (118g) has about 105 calories, 27g carbohydrates, and 3g fiber. Rich in potassium and vitamin B6 — a great natural pre-workout snack.";
  if (lower.includes('coffee') || lower.includes('latte') || lower.includes('cappuccino'))
    return "Black coffee is nearly zero calories (~2 kcal). A whole-milk latte is ~120 calories. A Starbucks vanilla latte (grande) is around 250 calories. Each pump of syrup adds about 20 calories.";
  if (lower.includes('egg') || lower.includes('eggs'))
    return "A large boiled egg is ~78 calories with 6g protein. Scrambled eggs with butter (2 eggs) are ~200 calories. Eggs are one of the most nutrient-dense foods per calorie ratio.";
  if (lower.includes('burger'))
    return "A 100g beef patty alone is ~250 calories. A full burger with bun and classic toppings is 400–650 calories. Cheese, sauces, and size are the biggest variables.";
  if (lower.includes('sushi') || lower.includes('roll'))
    return "A basic vegetable roll (6–8 pieces) is 200–280 calories. Salmon or tuna rolls: 250–350 calories. Specialty rolls with sauces and tempura can hit 500+ calories.";
  if (lower.includes('pasta'))
    return "One cup of cooked pasta is ~220 calories. Add marinara sauce for ~70 more. Creamy alfredo can add 200–400 calories per serving — portion size is everything with pasta!";
  if (lower.includes('apple'))
    return "A medium apple (182g) is about 95 calories, 25g carbs, and 4g fiber. Low glycemic index and high in antioxidants — one of the best snack choices out there.";
  if (lower.includes('chicken'))
    return "Grilled chicken breast (100g) is ~165 calories with 31g lean protein. Fried chicken breast can reach 300–400 calories. One of the best lean protein sources for calorie-conscious diets.";
  if (lower.includes('rice'))
    return "One cup of cooked white rice is ~206 calories; brown rice is ~216 calories with more fiber. Cauliflower rice is a great swap at only ~25 calories per cup.";
  if (lower.includes('bread') || lower.includes('toast'))
    return "A standard slice of white bread is 70–80 calories. Whole grain bread is similar but offers more fiber. Sourdough is typically 90–110 calories per slice.";
  if (lower.includes('steak'))
    return "A 150g lean beef steak (sirloin, grilled) is around 250–300 calories with ~40g protein. Fattier cuts like ribeye can be 350–450 calories for the same weight.";
  if (lower.includes('smoothie'))
    return "A homemade fruit smoothie is typically 150–250 calories depending on ingredients. Commercial smoothies can easily reach 400–600 calories — always check added sugars.";
  if (lower.includes('oatmeal') || lower.includes('oats'))
    return "A cup of plain cooked oatmeal is about 150 calories with 4g fiber and 5g protein. Add-ins like honey (~60 kcal/tbsp) and nuts (~170 kcal/oz) can double the count quickly.";

  if (hasImage && userText.trim()) {
    return `Looking at your photo combined with "${userText}" — this appears to be a well-portioned meal. My combined estimate is around 400–560 calories. For a more precise breakdown, let me know the exact ingredients and cooking method!`;
  }

  return `Great question about "${userText}"! Without more specific details, a typical serving would be in the 300–500 calorie range. Tell me more about the exact dish, portion size, or ingredients for a precise estimate.`;
}

function renderMessage(role, text, imageDataUrl) {
  const row = document.createElement('div');
  row.className = `msg-row ${role}`;

  const bubble = document.createElement('div');
  bubble.className = `msg-bubble ${role}`;

  if (imageDataUrl) {
    const img = document.createElement('img');
    img.src = imageDataUrl;
    img.alt = 'Uploaded food photo';
    img.className = 'msg-image';
    bubble.appendChild(img);
  }

  if (text) {
    const p = document.createElement('p');
    p.textContent = text;
    bubble.appendChild(p);
  }

  const time = document.createElement('span');
  time.className = `msg-time ${role}`;
  time.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  bubble.appendChild(time);

  row.appendChild(bubble);
  messagesEl.appendChild(row);
  scrollToBottom();
}

let typingEl = null;

function showTyping() {
  typingEl = document.createElement('div');
  typingEl.className = 'msg-row ai';
  typingEl.id = 'typing-indicator';

  const bubble = document.createElement('div');
  bubble.className = 'typing-bubble';
  bubble.innerHTML = `
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
    <div class="typing-dot"></div>
  `;
  typingEl.appendChild(bubble);
  messagesEl.appendChild(typingEl);
  scrollToBottom();
}

function hideTyping() {
  if (typingEl) {
    typingEl.remove();
    typingEl = null;
  }
}

function scrollToBottom() {
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

async function sendMessage() {
  const text = inputEl.value.trim();
  const imageUrl = pendingImageDataUrl;

  if (!text && !imageUrl) return;

  renderMessage('user', text, imageUrl);

  inputEl.value = '';
  autoResize();
  clearPendingImage();
  sendBtn.disabled = true;

  showTyping();

  await new Promise(resolve => setTimeout(resolve, 1800));

  const aiText = getAIResponse(text, !!imageUrl);

  hideTyping();
  renderMessage('ai', aiText, null);
}

function clearPendingImage() {
  pendingImageDataUrl = null;
  previewWrapper.style.display = 'none';
  previewThumb.src = '';
  fileInput.value = '';
  updateSendBtn();
}

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onloadend = () => {
    pendingImageDataUrl = reader.result;
    previewThumb.src = pendingImageDataUrl;
    previewWrapper.style.display = 'block';
    updateSendBtn();
  };
  reader.readAsDataURL(file);
});

cameraBtn.addEventListener('click', () => fileInput.click());
removeImageBtn.addEventListener('click', clearPendingImage);

function autoResize() {
  inputEl.style.height = 'auto';
  inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + 'px';
}

function updateSendBtn() {
  sendBtn.disabled = !inputEl.value.trim() && !pendingImageDataUrl;
}

inputEl.addEventListener('input', () => {
  autoResize();
  updateSendBtn();
});

inputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!sendBtn.disabled) sendMessage();
  }
});

sendBtn.addEventListener('click', () => {
  if (!sendBtn.disabled) sendMessage();
});

window.addEventListener('DOMContentLoaded', () => {
  renderMessage('ai', "Hi there! I'm your AI Calorie Assistant. Ask me anything about the calories in a meal, or upload a food photo and I'll analyze it for you.", null);
});
