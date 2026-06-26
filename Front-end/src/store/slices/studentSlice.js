import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Async Thunks
export const fetchAllStudents = createAsyncThunk(
  'students/fetchAll',
  async (queryParams = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/students', { params: queryParams });
      return response.data; // { message, students } (note: backend has pagination/filters)
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch students list');
    }
  }
);

export const updateStudentProfile = createAsyncThunk(
  'students/updateProfile',
  async ({ id, studentData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/students/${id}`, studentData);
      return response.data; // { message, student }
    } catch (error) {
      return rejectWithValue(error.response?.data?.messages || error.response?.data?.message || 'Failed to update student profile');
    }
  }
);

// Slice
const studentSlice = createSlice({
  name: 'students',
  initialState: {
    students: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearStudentStatus: (state) => {
      state.error = null;
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch All Students (Admin)
      .addCase(fetchAllStudents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.students = action.payload.students;
      })
      .addCase(fetchAllStudents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update Student Profile
      .addCase(updateStudentProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateStudentProfile.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.students.findIndex(s => s._id === action.payload.student._id);
        if (index !== -1) {
          state.students[index] = action.payload.student;
        }
        state.successMessage = action.payload.message;
      })
      .addCase(updateStudentProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearStudentStatus } = studentSlice.actions;
export default studentSlice.reducer;
