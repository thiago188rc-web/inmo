"use client";

import { useState } from "react";
import { PropertiesTable } from "@/components/propiedades/properties-table";
import { PropertyForm } from "@/components/propiedades/property-form";
import { PropertyDeleteDialog } from "@/components/propiedades/property-delete-dialog";
import { useProperties } from "@/contexts/properties-context";
import type { Property } from "@/types/property";

export default function PropiedadesPage() {
  const { deleteProperty } = useProperties();
  const [formOpen, setFormOpen] = useState(false);
  const [editingProp, setEditingProp] = useState<Property | null>(null);
  const [deletingProp, setDeletingProp] = useState<Property | null>(null);

  function handleEdit(p: Property) {
    setEditingProp(p);
    setFormOpen(true);
  }

  function handleFormClose() {
    setFormOpen(false);
    setEditingProp(null);
  }

  return (
    <>
      <PropertiesTable
        onNew={() => setFormOpen(true)}
        onEdit={handleEdit}
        onDelete={setDeletingProp}
      />

      <PropertyForm
        isOpen={formOpen}
        property={editingProp}
        onClose={handleFormClose}
      />

      <PropertyDeleteDialog
        property={deletingProp}
        onConfirm={() => {
          if (deletingProp) deleteProperty(deletingProp.id);
          setDeletingProp(null);
        }}
        onCancel={() => setDeletingProp(null)}
      />
    </>
  );
}
