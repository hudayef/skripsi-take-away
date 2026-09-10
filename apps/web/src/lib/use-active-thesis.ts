"use client";

/**
 * ===================================================
 * MODULE : useActiveThesis Hook
 * PURPOSE :
 * Loads the user's active thesis (auto-creating a
 * default one on first visit) for pages that persist
 * generated results to the backend.
 * ===================================================
 */

import { useEffect, useState } from "react";
import { apiClient } from "./axios";
import { toast } from "sonner";

interface ActiveThesis {
  id: string;
  title: string;
  department: string;
}

export function useActiveThesis() {
  const [thesis, setThesis] = useState<ActiveThesis | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadThesis = async () => {
      setIsLoading(true);
      try {
        const listRes = await apiClient.get("/thesis");
        let thesis = (listRes.data?.data ?? [])[0];

        if (!thesis) {
          const created = await apiClient.post("/thesis", {
            title: "Analisis Kualitas Layanan E-Commerce",
            department: "Sistem Informasi",
          });
          thesis = created.data?.data;
        }

        if (!thesis) {
          throw new Error("Failed to load thesis");
        }

        setThesis(thesis);
      } catch (error: any) {
        toast.error("Gagal memuat skripsi", {
          description: error.response?.data?.error || error.message || "Server tidak tersedia",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadThesis();
  }, []);

  return { thesis, isLoading };
}
