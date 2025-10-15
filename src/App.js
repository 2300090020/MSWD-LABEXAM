import { useEffect, useState } from "react";
import axios from "axios";
import {
  Container, Card, CardContent, Typography, IconButton,
  Dialog, DialogTitle, DialogContent, TextField, DialogActions,
  Button, Snackbar, Alert
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";

export default function App() {
  const [products, setProducts] = useState([]);
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState({});
  const [title, setTitle] = useState("");
  const [snack, setSnack] = useState({ open: false, msg: "", type: "success" });

  // Fetch data from FakeStore API
  useEffect(() => {
    axios.get("https://fakestoreapi.com/products")
      .then(res => setProducts(res.data))
      .catch(() => alert("❌ Failed to fetch products"));
  }, []);

  // Open edit dialog
  const handleEdit = (product) => {
    setSelected(product);
    setTitle(product.title);
    setOpen(true);
  };

  // Save updated title
  const handleSave = async () => {
    try {
      // PUT request to update title
      await axios.put(`https://fakestoreapi.com/products/${selected.id}`, {
        ...selected, title
      });

      // Update frontend display
      setProducts(p => p.map(x => x.id === selected.id ? { ...x, title } : x));

      // Send data to MongoDB Atlas backend
      await axios.post("https://your-mongodb-api-endpoint.com/api/products", {
        name: title,
        price: selected.price,
        category: selected.category
      });

      setSnack({ open: true, msg: "✅ Product Updated Successfully!", type: "success" });
      alert("✅ Product inserted into MongoDB Atlas!");
    } catch (err) {
      console.error(err);
      setSnack({ open: true, msg: "❌ Update Failed!", type: "error" });
      alert("❌ MongoDB insertion failed!");
    }
    setOpen(false);
  };

  return (
    <Container sx={{ mt: 3 }}>
      <Typography variant="h5" align="center" gutterBottom>🛍️ FakeStore Product Editor</Typography>

      {products.map((p) => (
        <Card key={p.id} sx={{ my: 2, borderRadius: 2, boxShadow: 2 }}>
          <CardContent>
            <Typography variant="h6">{p.title}</Typography>
            <Typography>Category: {p.category}</Typography>
            <Typography>Price: ${p.price}</Typography>
            <IconButton onClick={() => handleEdit(p)} color="primary">
              <EditIcon />
            </IconButton>
          </CardContent>
        </Card>
      ))}

      {/* Edit Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Edit Product Title</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            margin="dense"
            value={title}
            onChange={e => setTitle(e.target.value)}
            label="Product Title"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" color="primary">Save</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar Notification */}
      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack({ ...snack, open: false })}
      >
        <Alert severity={snack.type}>{snack.msg}</Alert>
      </Snackbar>
    </Container>
  );
}
