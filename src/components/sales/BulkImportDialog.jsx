import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Download, CheckCircle2, XCircle, AlertTriangle, Loader2 } from "lucide-react";

const REQUIRED_COLUMNS = ["sku", "quantity", "unit_price", "sale_date", "channel"];
const VALID_CHANNELS = ["website", "amazon", "etsy", "wholesale", "manual"];

function parseCSV(text) {
  const lines = text.trim().split("\n");
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  return lines.slice(1).filter((l) => l.trim()).map((line) => {
    const values = line.split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? ""]));
  });
}

function validateRow(row, products, index) {
  const errors = [];
  const product = products.find((p) => p.sku === row.sku);
  if (!row.sku) errors.push("Missing SKU");
  else if (!product) errors.push(`SKU "${row.sku}" not found`);
  if (!row.quantity || isNaN(Number(row.quantity)) || Number(row.quantity) <= 0) errors.push("Invalid quantity");
  if (!row.unit_price || isNaN(Number(row.unit_price))) errors.push("Invalid unit price");
  if (!row.sale_date) errors.push("Missing sale date");
  if (!VALID_CHANNELS.includes(row.channel)) errors.push(`Invalid channel (use: ${VALID_CHANNELS.join(", ")})`);
  return { row, product, errors, rowNum: index + 2 };
}

function downloadTemplate() {
  const csv = "sku,quantity,unit_price,sale_date,channel,order_id\nFK-CSW-CRW-M,2,14.99,2026-05-05,website,ORD-001\nFK-PLK-NSW-S,5,9.99,2026-05-05,amazon,ORD-002";
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "sales_import_template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export default function BulkImportDialog({ open, onOpenChange, products, onImport }) {
  const [parsed, setParsed] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const rows = parseCSV(ev.target.result);
      const validated = rows.map((row, i) => validateRow(row, products, i));
      setParsed(validated);
      setImportResult(null);
    };
    reader.readAsText(file);
  };

  const validRows = parsed?.filter((r) => r.errors.length === 0) || [];
  const invalidRows = parsed?.filter((r) => r.errors.length > 0) || [];

  const handleImport = async () => {
    setImporting(true);
    const sales = validRows.map((r) => ({
      product_id: r.product.id,
      product_name: r.product.name,
      sku: r.row.sku,
      quantity: Number(r.row.quantity),
      unit_price: Number(r.row.unit_price),
      total_amount: Number(r.row.quantity) * Number(r.row.unit_price),
      sale_date: new Date(r.row.sale_date).toISOString(),
      channel: r.row.channel,
      order_id: r.row.order_id || "",
    }));
    await onImport(sales);
    setImportResult({ count: sales.length });
    setImporting(false);
    setParsed(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleClose = () => {
    setParsed(null);
    setImportResult(null);
    if (fileRef.current) fileRef.current.value = "";
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Bulk Import Sales</DialogTitle>
          <DialogDescription>Upload a CSV file to import multiple sales at once. Stock levels will be updated automatically.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Template download */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border">
            <div>
              <p className="text-sm font-medium">Download CSV Template</p>
              <p className="text-xs text-muted-foreground">Required columns: {REQUIRED_COLUMNS.join(", ")}</p>
            </div>
            <Button variant="outline" size="sm" onClick={downloadTemplate}>
              <Download className="w-4 h-4 mr-2" />
              Template
            </Button>
          </div>

          {/* File upload */}
          {!importResult && (
            <div
              className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary transition-colors"
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm font-medium">Click to upload CSV</p>
              <p className="text-xs text-muted-foreground mt-1">or drag and drop your file here</p>
              <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
            </div>
          )}

          {/* Success result */}
          {importResult && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-200">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-700">{importResult.count} sales imported successfully!</p>
                <p className="text-sm text-green-600">Stock levels have been updated.</p>
              </div>
            </div>
          )}

          {/* Validation preview */}
          {parsed && !importResult && (
            <div className="space-y-3">
              <div className="flex gap-3">
                <Badge className="bg-green-100 text-green-700">{validRows.length} valid</Badge>
                {invalidRows.length > 0 && <Badge variant="destructive">{invalidRows.length} errors</Badge>}
              </div>

              {invalidRows.length > 0 && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 space-y-1 max-h-40 overflow-y-auto">
                  {invalidRows.map((r) => (
                    <div key={r.rowNum} className="flex items-start gap-2 text-sm">
                      <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                      <span><span className="font-medium">Row {r.rowNum}:</span> {r.errors.join(", ")}</span>
                    </div>
                  ))}
                </div>
              )}

              {validRows.length > 0 && (
                <div className="rounded-lg border overflow-hidden">
                  <div className="max-h-48 overflow-y-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-muted text-muted-foreground">
                        <tr>
                          <th className="text-left px-3 py-2">SKU</th>
                          <th className="text-left px-3 py-2">Qty</th>
                          <th className="text-left px-3 py-2">Total</th>
                          <th className="text-left px-3 py-2">Channel</th>
                          <th className="text-left px-3 py-2">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {validRows.map((r, i) => (
                          <tr key={i} className="border-t">
                            <td className="px-3 py-2 font-mono text-xs">{r.row.sku}</td>
                            <td className="px-3 py-2">{r.row.quantity}</td>
                            <td className="px-3 py-2">${(Number(r.row.quantity) * Number(r.row.unit_price)).toFixed(2)}</td>
                            <td className="px-3 py-2">{r.row.channel}</td>
                            <td className="px-3 py-2">{r.row.sale_date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {invalidRows.length > 0 && validRows.length > 0 && (
                <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  Only valid rows will be imported. Fix errors and re-upload to include the rest.
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <Button variant="outline" onClick={handleClose}>Cancel</Button>
                <Button onClick={handleImport} disabled={validRows.length === 0 || importing}>
                  {importing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                  Import {validRows.length} Sale{validRows.length !== 1 ? "s" : ""}
                </Button>
              </div>
            </div>
          )}

          {importResult && (
            <div className="flex justify-end">
              <Button onClick={handleClose}>Done</Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}