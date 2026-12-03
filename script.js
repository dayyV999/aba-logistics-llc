const inquiryClient = window.supabase.createClient(
  "https://vvdgmpessttyhwwihkuz.supabase.co",
  "sb_publishable_qSRsimb4LHAzRwrQ8-Kkgg_rzCmJJJq"
);

(function(){
  var els=document.querySelectorAll('section h2,.sub,.svc,.steps li,.who>div,.contact dl>div,.contact .btn');
  if(!('IntersectionObserver' in window)){return;}
  document.documentElement.classList.add('js');
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  },{threshold:.15,rootMargin:'0px 0px -6% 0px'});
  els.forEach(function(el,i){
    el.classList.add('rv');
    var sib=Array.prototype.indexOf.call(el.parentNode.children,el);
    el.style.transitionDelay=(Math.min(sib,5)*0.09)+'s';
    io.observe(el);
  });
})();

(function () {
  const client = window.supabase.createClient(
    "https://vvdgmpessttyhwwihkuz.supabase.co",
    "sb_publishable_qSRsimb4LHAzRwrQ8-Kkgg_rzCmJJJq"
  );

  const list = document.getElementById("revList");
  const empty = document.getElementById("revEmpty");
  const pick = document.getElementById("rvPick");
  const status = document.getElementById("rvStatus");
  const note = document.getElementById("rvNote");
  const send = document.getElementById("rvSend");

  let rating = 0;
  const stars = [];

  // Create the five rating buttons
  for (let i = 1; i <= 5; i++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "★";
    button.setAttribute("aria-label", i + " stars");

    button.addEventListener("click", () => {
      rating = i;
      stars.forEach((star, index) => {
        star.classList.toggle("on", index < rating);
      });
    });

    pick.appendChild(button);
    stars.push(button);
  }

  // Load customer reviews
  async function loadReviews() {
    const { data, error } = await client
      .from("reviews")
      .select("*")
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) {
      note.textContent = "Unable to load reviews right now.";
      return;
    }

    list.textContent = "";

    if (!data.length) {
      list.appendChild(empty);
      return;
    }

    data.forEach((review) => {
      const card = document.createElement("div");
      card.className = "rev";

      const starDisplay = document.createElement("div");
      starDisplay.className = "stars";
      starDisplay.textContent =
        "★".repeat(review.rating) + "☆".repeat(5 - review.rating);

      const paragraph = document.createElement("p");
      paragraph.textContent = review.review_text;

      const author = document.createElement("div");
      author.className = "who-n";
      author.textContent = review.name;

      card.append(starDisplay, paragraph, author);
      list.appendChild(card);
    });
  }

  // Submit a review
  send.addEventListener("click", async () => {
    const name =
      document.getElementById("rvName").value.trim() || "Anonymous";

    const reviewText =
      document.getElementById("rvText").value.trim();

    if (!rating) {
      status.textContent = "Please choose a star rating.";
      return;
    }

    if (reviewText.length < 5) {
      status.textContent = "Please write at least 5 characters.";
      return;
    }

    send.disabled = true;
    send.textContent = "Posting...";

    const { error } = await client.from("reviews").insert({
      name: name.slice(0, 60),
      rating: rating,
      review_text: reviewText.slice(0, 600)
    });

    if (error) {
  console.error("Supabase review error:", error);
  status.textContent = "Review error: " + error.message;
    } else {
      status.textContent = "Thank you! Your review was posted.";
      document.getElementById("rvName").value = "";
      document.getElementById("rvText").value = "";
      rating = 0;

      stars.forEach((star) => star.classList.remove("on"));

      await loadReviews();
    }

    send.disabled = false;
    send.textContent = "Post review";
  });

  loadReviews();
})();

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "✕" : "☰";
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "☰";
    });
  });
}

const quoteForm = document.getElementById("quoteForm");
const formMessage = document.getElementById("formMessage");
const inquiryReference = document.getElementById("inquiryReference");

if (quoteForm && formMessage) {
  quoteForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = quoteForm.querySelector('button[type="submit"]');
    const formData = new FormData(quoteForm);

    const reference = "ABA-" + Date.now().toString().slice(-8);

    button.disabled = true;
    button.textContent = "Sending...";
    formMessage.textContent = "Submitting your request...";

    const { error } = await inquiryClient
      .from("inquiries")
      .insert({
        reference,
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        service: formData.get("service"),
        address: formData.get("address") || null,
        target_date: formData.get("date") || null,
        details: formData.get("details")
      });

    if (error) {
      console.error("Inquiry submission error:", error);
      formMessage.textContent = "We couldn't submit your request. Please try again.";
      inquiryReference.textContent = "";
    } else {
      formMessage.textContent = "Thank you! Your quote request has been received.";
      inquiryReference.textContent = "Your reference number: " + reference;
      quoteForm.reset();
    }

    button.disabled = false;
    button.textContent = "Submit Quote Request";
  });
}
