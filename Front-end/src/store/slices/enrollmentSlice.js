import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

// Async Thunks
export const enrollInCourse = createAsyncThunk(
  'enrollments/enroll',
  async (enrollmentData, { rejectWithValue }) => {
    try {
      const response = await api.post('/enrollments', enrollmentData);
      return response.data; // { message, enrollment }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to enroll in course');
    }
  }
);

export const fetchMyEnrollments = createAsyncThunk(
  'enrollments/fetchMy',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/enrollments/my-enrollments');
      return response.data; // { message, count, enrollments }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch your enrollments');
    }
  }
);

export const fetchAllEnrollments = createAsyncThunk(
  'enrollments/fetchAll',
  async (queryParams = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/enrollments', { params: queryParams });
      return response.data; // { page, limit, total, pages, enrollments }
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch all enrollments');
    }
  }
);

export const updateEnrollment = createAsyncThunk(
  'enrollments/update',
  async ({ id, updateData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/enrollments/${id}`, updateData);
      return response.data; // { message, enrollment }
    } catch (error) {
      return rejectWithValue(error.response?.data?.messages || error.response?.data?.message || 'Failed to update enrollment');
    }
  }
);

export const cancelEnrollment = createAsyncThunk(
  'enrollments/cancel',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/enrollments/${id}`);
      return { id, message: response.data.message };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel enrollment');
    }
  }
);

// Slice
const enrollmentSlice = createSlice({
  name: 'enrollments',
  initialState: {
    enrollments: [],
    myEnrollments: [],
    loading: false,
    error: null,
    successMessage: null,
    // Admin list pagination
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
  reducers: {
    clearEnrollmentStatus: (state) => {
      state.error = null;
      state.successMessage = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Enroll In Course
      .addCase(enrollInCourse.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(enrollInCourse.fulfilled, (state, action) => {
        state.loading = false;
        state.myEnrollments.unshift(action.payload.enrollment);
        state.successMessage = action.payload.message;
      })
      .addCase(enrollInCourse.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch My Enrollments
      .addCase(fetchMyEnrollments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyEnrollments.fulfilled, (state, action) => {
        state.loading = false;
        state.myEnrollments = action.payload.enrollments;
      })
      .addCase(fetchMyEnrollments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch All Enrollments (Admin)
      .addCase(fetchAllEnrollments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllEnrollments.fulfilled, (state, action) => {
        state.loading = false;
        state.enrollments = action.payload.enrollments;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
      })
      .addCase(fetchAllEnrollments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Update Enrollment (Admin)
      .addCase(updateEnrollment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateEnrollment.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.enrollments.findIndex(e => e._id === action.payload.enrollment._id);
        if (index !== -1) {
          state.enrollments[index] = action.payload.enrollment;
        }
        state.successMessage = action.payload.message;
      })
      .addCase(updateEnrollment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Cancel/Delete Enrollment
      .addCase(cancelEnrollment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(cancelEnrollment.fulfilled, (state, action) => {
        state.loading = false;
        state.myEnrollments = state.myEnrollments.filter(e => e._id !== action.payload.id);
        state.enrollments = state.enrollments.filter(e => e._id !== action.payload.id);
        state.successMessage = action.payload.message;
      })
      .addCase(cancelEnrollment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearEnrollmentStatus } = enrollmentSlice.actions;
export default enrollmentSlice.reducer;
