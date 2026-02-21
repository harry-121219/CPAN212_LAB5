import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_PATH = path.join(__dirname, "..", "data", "clients.json");

// ─── Helpers ─────────────────────────────────────────────────────────────────

const loadClients = () => {
  const raw = fs.readFileSync(DATA_PATH, "utf-8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
};

const saveClients = (clients) => {
  fs.writeFileSync(DATA_PATH, JSON.stringify(clients, null, 2), "utf-8");
};

const findClientById = (clients, id) =>
  clients.find((c) => String(c.id) === String(id));

const nextId = (clients) =>
  clients.length > 0 ? Math.max(...clients.map((c) => c.id)) + 1 : 1;

const RISK_CATEGORIES = ["Low", "Medium", "High"];

// ─── SSR: Home ────────────────────────────────────────────────────────────────

export const renderHome = (req, res) => {
  res.render("pages/home", {
    pageTitle: "Home",
    message:
      "This portal demonstrates dynamic server-side rendering using EJS layouts and partials. JSON APIs are available for an AngularJS frontend that will be added later.",
    now: new Date().toLocaleString(),
  });
};

// ─── SSR: Clients List ────────────────────────────────────────────────────────

export const renderClientsList = (req, res) => {
  const clients = loadClients();
  res.render("pages/clients", {
    pageTitle: "Clients",
    clients,
    totalClients: clients.length,
    successMessage: req.query.success || null,
    now: new Date().toLocaleString(),
  });
};

// ─── SSR: Client Details ──────────────────────────────────────────────────────

export const renderClientDetails = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString(),
    });
  }
  res.render("pages/clientDetails", {
    pageTitle: "Client Profile",
    clientt,
    successMessage: req.query.success || null,
    now: new Date().toLocaleString(),
  });
};

// ─── SSR: Render Create Form ──────────────────────────────────────────────────

export const renderCreateForm = (req, res) => {
  res.render("pages/createClient", {
    pageTitle: "Add New Client",
    riskCategories: RISK_CATEGORIES,
    errors: [],
    formData: {},
    now: new Date().toLocaleString(),
  });
};

// ─── SSR: Handle Create Submit ────────────────────────────────────────────────

export const createClient = (req, res) => {
  const { fullName, email, riskCategory } = req.body;
  const errors = [];

  if (!fullName || fullName.trim().length < 2)
    errors.push("Full name must be at least 2 characters.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    errors.push("A valid email address is required.");
  if (!RISK_CATEGORIES.includes(riskCategory))
    errors.push("Please select a valid risk category.");

  if (errors.length > 0) {
    return res.status(422).render("pages/createClient", {
      pageTitle: "Add New Client",
      riskCategories: RISK_CATEGORIES,
      errors,
      formData: req.body,
      now: new Date().toLocaleString(),
    });
  }

  const clients = loadClients();
  const newClient = {
    id: nextId(clients),
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    riskCategory,
    createdDate: new Date().toISOString().split("T")[0],
  };
  clients.push(newClient);
  saveClients(clients);
  res.redirect(`/clients/${newClient.id}?success=Client+created+successfully`);
};

// ─── SSR: Render Edit Form ────────────────────────────────────────────────────

export const renderEditForm = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString(),
    });
  }
  res.render("pages/editClient", {
    pageTitle: "Edit Client",
    clientt,
    riskCategories: RISK_CATEGORIES,
    errors: [],
    formData: clientt,
    now: new Date().toLocaleString(),
  });
};

// ─── SSR: Handle Update Submit ────────────────────────────────────────────────

export const updateClient = (req, res) => {
  const clients = loadClients();
  const index = clients.findIndex((c) => String(c.id) === String(req.params.id));

  if (index === -1) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString(),
    });
  }

  const { fullName, email, riskCategory } = req.body;
  const errors = [];

  if (!fullName || fullName.trim().length < 2)
    errors.push("Full name must be at least 2 characters.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    errors.push("A valid email address is required.");
  if (!RISK_CATEGORIES.includes(riskCategory))
    errors.push("Please select a valid risk category.");

  if (errors.length > 0) {
    return res.status(422).render("pages/editClient", {
      pageTitle: "Edit Client",
      clientt: clients[index],
      riskCategories: RISK_CATEGORIES,
      errors,
      formData: req.body,
      now: new Date().toLocaleString(),
    });
  }

  clients[index] = {
    ...clients[index],
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    riskCategory,
  };
  saveClients(clients);
  res.redirect(`/clients/${clients[index].id}?success=Client+updated+successfully`);
};

// ─── SSR: Render Delete Confirmation ─────────────────────────────────────────

export const renderDeleteConfirm = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString(),
    });
  }
  res.render("pages/deleteClient", {
    pageTitle: "Delete Client",
    clientt,
    now: new Date().toLocaleString(),
  });
};

// ─── SSR: Handle Delete Submit ────────────────────────────────────────────────

export const deleteClient = (req, res) => {
  const clients = loadClients();
  const index = clients.findIndex((c) => String(c.id) === String(req.params.id));

  if (index === -1) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString(),
    });
  }

  const removed = clients.splice(index, 1)[0];
  saveClients(clients);
  res.redirect(`/clients?success=Client+deleted+successfully`);
};

// ─── API: GET all clients ─────────────────────────────────────────────────────

export const apiGetClients = (req, res) => {
  const clients = loadClients();
  res.json({ total: clients.length, clients });
};

// ─── API: GET client by id ────────────────────────────────────────────────────

export const apiGetClientById = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) {
    return res.status(404).json({ error: "Client Not Found", id: req.params.id });
  }
  res.json({ clientt });
};

// ─── API: POST create client ──────────────────────────────────────────────────

export const apiCreateClient = (req, res) => {
  const { fullName, email, riskCategory } = req.body;
  const errors = [];

  if (!fullName || fullName.trim().length < 2)
    errors.push("Full name must be at least 2 characters.");
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    errors.push("A valid email address is required.");
  if (!RISK_CATEGORIES.includes(riskCategory))
    errors.push("riskCategory must be Low, Medium, or High.");

  if (errors.length > 0) return res.status(422).json({ errors });

  const clients = loadClients();
  const newClient = {
    id: nextId(clients),
    fullName: fullName.trim(),
    email: email.trim().toLowerCase(),
    riskCategory,
    createdDate: new Date().toISOString().split("T")[0],
  };
  clients.push(newClient);
  saveClients(clients);
  res.status(201).json({ client: newClient });
};

// ─── API: PUT update client ───────────────────────────────────────────────────

export const apiUpdateClient = (req, res) => {
  const clients = loadClients();
  const index = clients.findIndex((c) => String(c.id) === String(req.params.id));
  if (index === -1)
    return res.status(404).json({ error: "Client Not Found", id: req.params.id });

  const { fullName, email, riskCategory } = req.body;
  const errors = [];

  if (fullName !== undefined && fullName.trim().length < 2)
    errors.push("Full name must be at least 2 characters.");
  if (email !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    errors.push("A valid email address is required.");
  if (riskCategory !== undefined && !RISK_CATEGORIES.includes(riskCategory))
    errors.push("riskCategory must be Low, Medium, or High.");

  if (errors.length > 0) return res.status(422).json({ errors });

  clients[index] = {
    ...clients[index],
    ...(fullName && { fullName: fullName.trim() }),
    ...(email && { email: email.trim().toLowerCase() }),
    ...(riskCategory && { riskCategory }),
  };
  saveClients(clients);
  res.json({ client: clients[index] });
};

// ─── API: DELETE client ───────────────────────────────────────────────────────

export const apiDeleteClient = (req, res) => {
  const clients = loadClients();
  const index = clients.findIndex((c) => String(c.id) === String(req.params.id));
  if (index === -1)
    return res.status(404).json({ error: "Client Not Found", id: req.params.id });

  const removed = clients.splice(index, 1)[0];
  saveClients(clients);
  res.json({ message: "Client deleted successfully", client: removed });
};
