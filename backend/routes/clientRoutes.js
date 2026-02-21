import express from "express";
import {
  renderHome,
  renderClientsList,
  renderClientDetails,
  renderCreateForm,
  createClient,
  renderEditForm,
  updateClient,
  renderDeleteConfirm,
  deleteClient,
  apiGetClients,
  apiGetClientById,
  apiCreateClient,
  apiUpdateClient,
  apiDeleteClient,
} from "../controllers/clientController.js";

const router = express.Router();

// ─── SSR Routes ───────────────────────────────────────────────────────────────

router.get("/", renderHome);

router.get("/clients", renderClientsList);
router.get("/clients/new", renderCreateForm);
router.post("/clients", createClient);

router.get("/clients/:id", renderClientDetails);
router.get("/clients/:id/edit", renderEditForm);
router.post("/clients/:id/edit", updateClient);          // form-based PUT

router.get("/clients/:id/delete", renderDeleteConfirm);
router.post("/clients/:id/delete", deleteClient);         // form-based DELETE

// ─── API Routes ───────────────────────────────────────────────────────────────

router.get("/api/clients", apiGetClients);
router.post("/api/clients", apiCreateClient);

router.get("/api/clients/:id", apiGetClientById);
router.put("/api/clients/:id", apiUpdateClient);
router.delete("/api/clients/:id", apiDeleteClient);

export default router;
