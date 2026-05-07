import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Pencil } from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import ProductFormDialog from "@/components/products/ProductFormDialog";
import BulkUpdateDialog from "@/components/products/BulkUpdateDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function Products() {
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => base44.entities.Product.list("-created_date"),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Product.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setFormOpen(false);
      toast.success("Product added!");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Product.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      setFormOpen(false);
      setEditProduct(null);
      toast.success("Product updated!");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Product.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product deleted");
    },
  });

  const handleSubmit = async (data) => {
    if (editProduct) {
      await updateMutation.mutateAsync({ id: editProduct.id, data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleEdit = (product) => {
    setEditProduct(product);
    setFormOpen(true);
  };

  const handleDelete = (product) => {
    if (window.confirm(`Delete "${product.name}"?`)) {
      deleteMutation.mutate(product.id);
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleBulkUpdate = async (updates) => {
    const ids = Array.from(selectedIds);
    await Promise.all(ids.map((id) => base44.entities.Product.update(id, updates)));
    queryClient.invalidateQueries({ queryKey: ["products"] });
    setSelectedIds(new Set());
    toast.success(`${ids.length} products updated!`);
  };

  const filtered = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase()) ||
      p.color?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold">Products</h1>
          <p className="text-muted-foreground mt-1">{products.length} socks in catalog</p>
        </div>
        <div className="flex gap-2">
          {selectedIds.size > 0 && (
            <Button variant="outline" onClick={() => setBulkOpen(true)}>
              <Pencil className="w-4 h-4 mr-2" />
              Edit {selectedIds.size} Selected
            </Button>
          )}
          <Button
            onClick={() => {
              setEditProduct(null);
              setFormOpen(true);
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Sock
          </Button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, SKU, or color..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-72 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">🧦</p>
          <p className="text-lg font-heading font-semibold">No socks found</p>
          <p className="text-muted-foreground text-sm mt-1">Add your first product to get started</p>
        </div>
      ) : (
        <>
        {selectedIds.size > 0 && (
          <div className="flex items-center gap-3 px-4 py-2 bg-primary/5 border border-primary/20 rounded-lg text-sm">
            <span className="font-medium">{selectedIds.size} product{selectedIds.size !== 1 ? "s" : ""} selected</span>
            <button className="text-muted-foreground hover:text-foreground underline text-xs" onClick={() => setSelectedIds(new Set())}>Clear</button>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <div
              key={product.id}
              className={`relative rounded-xl cursor-pointer ring-2 transition-all ${selectedIds.has(product.id) ? "ring-primary" : "ring-transparent"}`}
              onClick={() => toggleSelect(product.id)}
            >
              <ProductCard product={product} onEdit={handleEdit} onDelete={handleDelete} />
              {selectedIds.has(product.id) && (
                <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                </div>
              )}
            </div>
          ))}
        </div>
        </>
      )}

      <BulkUpdateDialog
        open={bulkOpen}
        onOpenChange={setBulkOpen}
        selectedProducts={filtered.filter((p) => selectedIds.has(p.id))}
        onUpdate={handleBulkUpdate}
      />
      <ProductFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditProduct(null);
        }}
        onSubmit={handleSubmit}
        product={editProduct}
      />
    </div>
  );
}