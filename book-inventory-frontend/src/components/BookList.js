import React, { useState, useEffect } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  TextField,
  MenuItem,
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { toast } from 'react-toastify';
import { getAllBooks, deleteBook } from '../services/api';
import EditBookModal from './EditBookModal';
import DeleteConfirmation from './DeleteConfirmation';

const BookList = ({ refresh }) => {
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState({ totalBooks: 0, outOfStock: 0 });
  const [selectedBook, setSelectedBook] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGenre, setFilterGenre] = useState('');

  const fetchBooks = async () => {
    try {
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (filterGenre) params.genre = filterGenre;

      const response = await getAllBooks(params);
      setBooks(response.data);
      setStats(response.stats);
    } catch (error) {
      toast.error('Failed to fetch books');
    }
  };

  useEffect(() => {
    fetchBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh, searchTerm, filterGenre]);

  const handleEdit = (book) => {
    setSelectedBook(book);
    setShowEditModal(true);
  };

  const handleDeleteClick = (book) => {
    setBookToDelete(book);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteBook(bookToDelete._id);
      toast.success('Book deleted successfully!');
      setShowDeleteModal(false);
      setBookToDelete(null);
      fetchBooks();
    } catch (error) {
      toast.error('Failed to delete book');
    }
  };

  const handleBookUpdated = () => {
    setShowEditModal(false);
    setSelectedBook(null);
    fetchBooks();
  };

  const genres = [...new Set(books.map((book) => book.genre))];

  return (
    <Box>
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
            }}
          >
            <CardContent>
              <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                📚 Total Books
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 700 }}>
                {stats.totalBooks}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6}>
          <Card
            sx={{
              background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
              color: 'white',
            }}
          >
            <CardContent>
              <Typography color="inherit" gutterBottom sx={{ opacity: 0.9 }}>
                ⚠️ Out of Stock
              </Typography>
              <Typography variant="h3" sx={{ fontWeight: 700 }}>
                {stats.outOfStock}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Box 
        sx={{ 
          display: 'flex', 
          gap: 2, 
          mb: 4,
          p: 3,
          background: 'white',
          borderRadius: 3,
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        }}
      >
        <TextField
          fullWidth
          label="🔍 Search by title or author"
          variant="outlined"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
            },
          }}
        />
        <TextField
          select
          label="📑 Filter by Genre"
          value={filterGenre}
          onChange={(e) => setFilterGenre(e.target.value)}
          sx={{ 
            minWidth: 200,
            '& .MuiOutlinedInput-root': {
              borderRadius: 2,
            },
          }}
        >
          <MenuItem value="">All Genres</MenuItem>
          {genres.map((genre) => (
            <MenuItem key={genre} value={genre}>
              {genre}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      {/* Books Table */}
      <TableContainer 
        component={Paper}
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        }}
      >
        <Table>
          <TableHead>
            <TableRow
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              }}
            >
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>📖 Title</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>✍️ Author</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>📚 Genre</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>💰 Price</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>📦 Stock</TableCell>
              <TableCell sx={{ color: 'white', fontWeight: 700 }}>📅 Year</TableCell>
              <TableCell align="center" sx={{ color: 'white', fontWeight: 700 }}>⚙️ Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {books.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 8 }}>
                  <Typography variant="h6" color="textSecondary">
                    📭 No books found
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                    Try adjusting your search or add a new book!
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              books.map((book, index) => (
                <TableRow
                  key={book._id}
                  sx={{
                    backgroundColor: book.stock === 0 ? '#ffebee' : 'inherit',
                    transition: 'all 0.3s ease',
                    animation: `fadeInScale 0.5s ease-out ${index * 0.1}s both`,
                    '&:hover': {
                      backgroundColor: book.stock === 0 ? '#ffcdd2' : '#f5f5f5',
                      transform: 'scale(1.01)',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <TableCell>{book.title}</TableCell>
                  <TableCell>{book.author}</TableCell>
                  <TableCell>{book.genre}</TableCell>
                  <TableCell>${book.price.toFixed(2)}</TableCell>
                  <TableCell>
                    {book.stock === 0 ? (
                      <Chip label="Out of Stock" color="error" size="small" />
                    ) : (
                      book.stock
                    )}
                  </TableCell>
                  <TableCell>{book.publishedYear || 'N/A'}</TableCell>
                  <TableCell align="center">
                    <IconButton
                      color="primary"
                      onClick={() => handleEdit(book)}
                      size="small"
                      sx={{
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'scale(1.2) rotate(10deg)',
                        },
                      }}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDeleteClick(book)}
                      size="small"
                      sx={{
                        transition: 'all 0.3s ease',
                        '&:hover': {
                          transform: 'scale(1.2) rotate(-10deg)',
                        },
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Edit Modal */}
      {showEditModal && (
        <EditBookModal
          open={showEditModal}
          onClose={() => setShowEditModal(false)}
          book={selectedBook}
          onBookUpdated={handleBookUpdated}
        />
      )}

      {/* Delete Confirmation */}
      {showDeleteModal && (
        <DeleteConfirmation
          open={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          book={bookToDelete}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </Box>
  );
};

export default BookList;
