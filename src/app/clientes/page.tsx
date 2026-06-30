"use client";

import { useState } from "react";
import { ClientsTable } from "@/components/clientes/clients-table";
import { ClientForm } from "@/components/clientes/client-form";
import { DeleteDialog } from "@/components/clientes/delete-dialog";
import { useClients } from "@/contexts/clients-context";
import type { Client } from "@/types/client";

export default function ClientesPage() {
  const { deleteClient } = useClients();
  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);

  function handleEdit(client: Client) {
    setEditingClient(client);
    setFormOpen(true);
  }

  function handleFormClose() {
    setFormOpen(false);
    setEditingClient(null);
  }

  return (
    <>
      <ClientsTable
        onNew={() => setFormOpen(true)}
        onEdit={handleEdit}
        onDelete={setDeletingClient}
      />

      <ClientForm
        isOpen={formOpen}
        client={editingClient}
        onClose={handleFormClose}
      />

      <DeleteDialog
        client={deletingClient}
        onConfirm={() => {
          if (deletingClient) deleteClient(deletingClient.id);
          setDeletingClient(null);
        }}
        onCancel={() => setDeletingClient(null)}
      />
    </>
  );
}
