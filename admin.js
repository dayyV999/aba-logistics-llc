
const supabaseClient = window.supabase.createClient(
  "https://vvdgmpessttyhwwihkuz.supabase.co",
  "sb_publishable_qSRsimb4LHAzRwrQ8-Kkgg_rzCmJJJq"
);

const loginForm = document.getElementById("adminLogin");
const dashboard = document.getElementById("adminDashboard");
const message = document.getElementById("adminMessage");

async function checkAdmin() {
  const { data: { user } } = await supabaseClient.auth.getUser();

  if (!user) return;

  const { data, error } = await supabaseClient.rpc("is_admin");

  if (error || data !== true) {
    message.textContent = "You do not have administrator access.";
    await supabaseClient.auth.signOut();
    return;
  }

  loginForm.hidden = true;
  dashboard.hidden = false;
    loadPendingReviews();
    loadInquiries();
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  message.textContent = "Signing in...";

  const email = document.getElementById("adminEmail").value;
  const password = document.getElementById("adminPassword").value;

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    message.textContent = "Login failed. Check your email and password.";
    return;
  }

  await checkAdmin();
});

document.getElementById("adminLogout").addEventListener("click", async () => {
  await supabaseClient.auth.signOut();
  dashboard.hidden = true;
  loginForm.hidden = false;
  message.textContent = "You have signed out.";
});

checkAdmin();

async function loadPendingReviews() {
  const container = document.getElementById("pendingReviews");

  container.textContent = "Loading reviews...";

  const { data, error } = await supabaseClient
    .from("reviews")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  if (error) {
    container.textContent = "Unable to load pending reviews.";
    console.error(error);
    return;
  }

  container.textContent = "";

  if (!data.length) {
    container.textContent = "No pending reviews.";
    return;
  }

  data.forEach((review) => {
    const card = document.createElement("div");
    card.className = "rev";

    const name = document.createElement("h4");
    name.textContent = review.name;

    const rating = document.createElement("p");
    rating.textContent = "Rating: " + review.rating + "/5";

    const content = document.createElement("p");
    content.textContent = review.review_text;

    const approve = document.createElement("button");
    approve.textContent = "Approve";
    approve.className = "btn";

    approve.addEventListener("click", async () => {
      const { error } = await supabaseClient
        .from("reviews")
        .update({ status: "approved" })
        .eq("id", review.id);

      if (error) {
        alert("Could not approve review.");
        return;
      }

      loadPendingReviews();
    });

    const reject = document.createElement("button");
    reject.textContent = "Reject";

    reject.addEventListener("click", async () => {
      const { error } = await supabaseClient
        .from("reviews")
        .update({ status: "rejected" })
        .eq("id", review.id);

      if (error) {
        alert("Could not reject review.");
        return;
      }

      loadPendingReviews();
    });

    card.append(name, rating, content, approve, reject);
    container.appendChild(card);
  });
}
async function loadInquiries() {
  const container = document.getElementById("inquiryList");
  if (!container) return;

  container.textContent = "Loading inquiries...";

  const { data, error } = await supabaseClient
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Inquiry loading error:", error);
    container.textContent = "Unable to load inquiries.";
    return;
  }

  container.textContent = "";

  if (!data.length) {
    container.textContent = "No customer inquiries yet.";
    return;
  }

  data.forEach((inquiry) => {
    const card = document.createElement("div");
    card.className = "rev";

    const title = document.createElement("h4");
    title.textContent = inquiry.name + " — " + inquiry.reference;

    const details = document.createElement("p");
    details.textContent =
      inquiry.service + " | " + inquiry.email + " | " + inquiry.phone;

    const description = document.createElement("p");
    description.textContent = inquiry.details;

    const status = document.createElement("p");
    status.textContent = "Status: " + inquiry.status;

    card.append(title, details, description, status);
    container.appendChild(card);
  });
}