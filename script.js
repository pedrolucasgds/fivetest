const header = document.querySelector(".site-header");
const navToggle = document.getElementById("navToggle");
const navMenu = document.getElementById("navMenu");
const currentYear = document.getElementById("currentYear");
const toast = document.getElementById("toast");
const shareButton = document.getElementById("shareButton");
const copyAddressButton = document.getElementById("copyAddressButton");

// Horários de funcionamento para exibição dinâmica (opcional)
const businessHours = {
  weekday: { open: "05:00", close: "22:00" },
  saturday: { open1: "09:00", close1: "13:00", open2: "17:00", close2: "20:00" },
  sunday: null
};

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");

  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }

  return new Promise((resolve, reject) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();

    try {
      const success = document.execCommand("copy");
      document.body.removeChild(textarea);

      if (!success) {
        reject(new Error("Falha ao copiar"));
        return;
      }

      resolve();
    } catch (error) {
      document.body.removeChild(textarea);
      reject(error);
    }
  });
}

function handleHeader() {
  if (!header) return;
  header.classList.toggle("scrolled", window.scrollY > 12);
}

// Função para verificar se a academia está aberta agora (baseado nos horários)
function getCurrentStatus() {
  const now = new Date();
  const day = now.getDay(); // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const currentTime = hours * 60 + minutes;

  // Domingo (0)
  if (day === 0) {
    return { isOpen: false, message: "Fechado · Abre amanhã às 05:00" };
  }

  // Sábado (6)
  if (day === 6) {
    const open1Start = 9 * 60; // 09:00
    const open1End = 13 * 60;   // 13:00
    const open2Start = 17 * 60; // 17:00
    const open2End = 20 * 60;   // 20:00

    if (currentTime >= open1Start && currentTime < open1End) {
      return { isOpen: true, message: "Aberto · Fecha às 13:00" };
    }
    if (currentTime >= open2Start && currentTime < open2End) {
      return { isOpen: true, message: "Aberto · Fecha às 20:00" };
    }
    if (currentTime < open1Start) {
      return { isOpen: false, message: "Fechado · Abre às 09:00" };
    }
    if (currentTime >= open1End && currentTime < open2Start) {
      return { isOpen: false, message: "Fechado · Abre às 17:00" };
    }
    return { isOpen: false, message: "Fechado · Abre segunda às 05:00" };
  }

  // Segunda a Sexta (1-5)
  const weekdayStart = 5 * 60;  // 05:00
  const weekdayEnd = 22 * 60;   // 22:00

  if (currentTime >= weekdayStart && currentTime < weekdayEnd) {
    return { isOpen: true, message: "Aberto · Fecha às 22:00" };
  }
  if (currentTime < weekdayStart) {
    return { isOpen: false, message: "Fechado · Abre às 05:00" };
  }
  return { isOpen: false, message: "Fechado · Abre amanhã às 05:00" };
}

// Atualiza o status na interface
function updateStatusDisplay() {
  const statusElement = document.querySelector(".quick-card strong");
  const statusSmall = document.querySelector(".quick-card small");
  const routeBoxStrong = document.querySelector(".route-box strong");
  
  const status = getCurrentStatus();
  
  if (statusElement) {
    statusElement.textContent = status.isOpen ? "Aberto" : "Fechado";
  }
  if (statusSmall) {
    statusSmall.textContent = status.message;
  }
  if (routeBoxStrong) {
    routeBoxStrong.textContent = status.message;
  }
}

// Menu mobile
if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Ano atual no footer
if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}

// Compartilhar
if (shareButton) {
  shareButton.addEventListener("click", async () => {
    const shareData = {
      title: "FIVE FOR ALL",
      text: "Conheça a FIVE FOR ALL, academia em Pirapora - MG. Seg-Sex 05h-22h, Sáb 09h-13h e 17h-20h.",
      url: window.location.protocol.startsWith("http") ? window.location.href : undefined
    };

    const fallbackText =
      "FIVE FOR ALL | Academia em Pirapora - MG | Telefone: (38) 99255-5555 | Endereço: Av. Jefferson Gitirana, 790 - Nova Pirapora, Pirapora - MG";

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await copyText(fallbackText);
        showToast("📋 Informações copiadas para a área de transferência.");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        showToast("Não foi possível compartilhar agora.");
      }
    }
  });
}

// Copiar endereço
if (copyAddressButton) {
  copyAddressButton.addEventListener("click", async () => {
    const address =
      "Av. Jefferson Gitirana, 790 - Nova Pirapora, Pirapora - MG, 39270-000";

    try {
      await copyText(address);
      showToast("📍 Endereço copiado com sucesso!");
    } catch (error) {
      showToast("Não foi possível copiar o endereço.");
    }
  });
}

// Reveal animations
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && revealElements.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

// Atualizar link ativo no menu
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll('.nav a[href^="#"]');

function updateActiveLink() {
  let currentSectionId = "";

  sections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top <= 140 && rect.bottom >= 140) {
      currentSectionId = section.id;
    }
  });

  navLinks.forEach((link) => {
    const target = link.getAttribute("href");
    link.classList.toggle("active", target === `#${currentSectionId}`);
  });
}

// Event listeners
window.addEventListener("scroll", () => {
  handleHeader();
  updateActiveLink();
});

window.addEventListener("load", () => {
  handleHeader();
  updateActiveLink();
  updateStatusDisplay();
});

// Atualiza status a cada minuto (opcional)
setInterval(updateStatusDisplay, 60000);