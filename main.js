import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loadStripe } from '@stripe/stripe-js';

gsap.registerPlugin(ScrollTrigger);

// --- GSAP Scrollytelling ---
const initAnimations = () => {
  // Reveal animations for sections
  const reveals = document.querySelectorAll('.reveal');

  reveals.forEach((el) => {
    gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        toggleActions: 'play none none none'
      },
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: 'power3.out'
    });
  });

  // Specific animation for Hero H1
  gsap.from('.hero h1', {
    duration: 1.5,
    y: 100,
    opacity: 0,
    ease: 'power4.out',
    delay: 0.5
  });

  // Gallery items staggered reveal
  gsap.to('.gallery-item', {
    scrollTrigger: {
      trigger: '.gallery-grid',
      start: 'top 80%'
    },
    opacity: 1,
    y: 0,
    duration: 0.8,
    stagger: 0.2,
    ease: 'power2.out'
  });
};

// --- Pricing Logic ---
const PRICING = {
  saturday: { premium: 60, mid: 50, value: 40 },
  sunday: { premium: 50, mid: 41.50, value: 33.20 }
};

const calculatePrice = () => {
  const days = document.querySelector('#days-select').value;
  const stallType = document.querySelector('#stall-type-select').value;
  const isStudent = document.querySelector('#student-select').value === 'yes';

  if (!days || !stallType) return 0;

  let total = 0;
  if (days === 'saturday' || days === 'both') {
    total += PRICING.saturday[stallType];
  }
  if (days === 'sunday' || days === 'both') {
    total += PRICING.sunday[stallType];
  }

  // Apply "Both Days" 15% discount
  if (days === 'both') {
    total = total * 0.85;
  }

  // Apply Student Discount: €5 for 1 day, €10 for 2 days
  if (isStudent) {
    const studentDiscount = (days === 'both') ? 10 : 5;
    total -= studentDiscount;
  }

  return Math.max(0, total);
};

const updatePriceDisplay = () => {
  const total = calculatePrice();
  const display = document.querySelector('#price-display');
  if (display) {
    display.innerText = `Total: €${total.toFixed(2)}`;
  }
  return total;
};

// --- Stripe Integration ---
const initStripe = async () => {
  // Updated with User's Live Key
  const stripe = await loadStripe('pk_live_51T7drOBn7ghyy2AGPC61fIdz6aAHki35M0Ar1nRvKNVQkv7pnsqfpQsC8l6XUOUlMoPZ1qUfJAYgEMjm6b2t4OTI00euOsJMth');
  if (!stripe) return;

  const getOptions = (amount) => ({
    mode: 'payment',
    amount: Math.round(amount * 100),
    currency: 'eur',
    appearance: {
      theme: 'night',
      variables: {
        colorPrimary: '#e63946',
        colorBackground: 'rgba(255,255,255,0.05)',
        colorText: '#ffffff',
      },
    },
  });

  let elements;
  let paymentElement;

  const mountStripe = (amount) => {
    if (paymentElement) paymentElement.unmount();
    elements = stripe.elements(getOptions(amount));
    paymentElement = elements.create('payment');
    paymentElement.mount('#payment-element');
  };

  // Initial mount with 0 or default
  mountStripe(0);

  // Listen for changes to update price and Stripe
  ['#days-select', '#stall-type-select', '#student-select'].forEach(id => {
    document.querySelector(id).addEventListener('change', () => {
      const newTotal = updatePriceDisplay();
      if (newTotal > 0) {
        // In a real app, you would update the PaymentIntent on the server and then update elements
        console.log(`Updating Stripe amount to: ${Math.round(newTotal * 100)} cents`);
        // mountStripe(newTotal); // Re-mounting for demo purposes
      }
    });
  });
};

// --- Form Submission ---
const initForm = () => {
  const form = document.querySelector('#signup-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for registering! In a production environment, this would process your payment via Stripe.');
  });
}

// Initialize everything
window.addEventListener('DOMContentLoaded', () => {
  initAnimations();
  initStripe();
  initForm();
});
