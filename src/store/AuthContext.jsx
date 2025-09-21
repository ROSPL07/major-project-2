import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import useLocalStorage from '../hooks/useLocalStorage';

const API_URL = '/api/users';

// Create context
const AuthContext = createContext();

// Default state
const defaultState = {
  isAuthenticated: false,
  user: null,
  token: null,
  medicalHistory: {
    conditions: [],
    allergies: [],
    currentMedications: []
  }
};

// Storage key
const AUTH_STORAGE_KEY = 'curalens_auth_v1';

// Custom hook to use the auth context
export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}

// Auth Provider component for user authentication and profile management
export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(defaultState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { get, set } = useLocalStorage();
  
  // Load state from localStorage on mount
  useEffect(() => {
    const savedState = get(AUTH_STORAGE_KEY, defaultState);
    setAuthState(savedState);
    
    // Set axios auth header if token exists
    if (savedState.token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${savedState.token}`;
    }
  }, []);
  
  // Save state to localStorage when it changes
  useEffect(() => {
    const timer = setTimeout(() => {
      set(AUTH_STORAGE_KEY, authState);
      
      // Update axios auth header
      if (authState.token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${authState.token}`;
      } else {
        delete axios.defaults.headers.common['Authorization'];
      }
    }, 300);
    
    return () => clearTimeout(timer);
  }, [authState, set]);
  
  // Register a new user
  const register = async (userData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(API_URL, userData);
      
      setAuthState({
        isAuthenticated: true,
        user: response.data,
        token: response.data.token,
        medicalHistory: response.data.medicalHistory || {
          conditions: [],
          allergies: [],
          currentMedications: []
        }
      });
      
      setLoading(false);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
      setLoading(false);
      throw err;
    }
  };
  
  // Login an existing user
  const login = async (userData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(`${API_URL}/login`, userData);
      
      setAuthState({
        isAuthenticated: true,
        user: response.data,
        token: response.data.token,
        medicalHistory: response.data.medicalHistory || {
          conditions: [],
          allergies: [],
          currentMedications: []
        }
      });
      
      setLoading(false);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
      setLoading(false);
      throw err;
    }
  };
  
  // Logout the current user
  const logout = () => {
    delete axios.defaults.headers.common['Authorization'];
    setAuthState(defaultState);
  };
  
  // Update user profile
  const updateProfile = async (userData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.put(`${API_URL}/profile`, userData);
      
      setAuthState(prevState => ({
        ...prevState,
        user: {
          ...prevState.user,
          ...response.data
        },
        token: response.data.token || prevState.token,
        medicalHistory: response.data.medicalHistory || prevState.medicalHistory
      }));
      
      setLoading(false);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Profile update failed');
      setLoading(false);
      throw err;
    }
  };
  
  // Update medical history
  const updateMedicalHistory = async (medicalData) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.put(`${API_URL}/profile`, {
        medicalHistory: {
          ...authState.medicalHistory,
          ...medicalData
        }
      });
      
      setAuthState(prevState => ({
        ...prevState,
        medicalHistory: response.data.medicalHistory || {
          ...prevState.medicalHistory,
          ...medicalData
        }
      }));
      
      setLoading(false);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Medical history update failed');
      setLoading(false);
      throw err;
    }
  };
  
  // Check if a medicine is safe for the user based on their medical profile
  const checkMedicineSafety = (medicineDetails) => {
    // Default to safe if no medical history or medicine details
    if (!authState.medicalHistory) return { safe: true, warnings: [] };
    
    const warnings = [];
    let isSafe = true;
    
    // Check for allergies
    if (medicineDetails?.ingredients && authState.medicalHistory.allergies) {
      const allergyMatch = authState.medicalHistory.allergies.some(allergy => 
        medicineDetails.ingredients.some(ingredient => 
          ingredient.toLowerCase().includes(allergy.toLowerCase())
        )
      );
      
      if (allergyMatch) {
        warnings.push('This medicine contains ingredients you may be allergic to.');
        isSafe = false;
      }
    }
    
    // Check for conditions
    if (medicineDetails?.contraindications && authState.medicalHistory.conditions) {
      const conditionMatch = authState.medicalHistory.conditions.some(condition => 
        medicineDetails.contraindications.some(contraindication => 
          contraindication.toLowerCase().includes(condition.toLowerCase())
        )
      );
      
      if (conditionMatch) {
        warnings.push('This medicine may not be suitable for your medical condition.');
        isSafe = false;
      }
    }
    
    // Check for potential drug interactions with current medications
    if (authState.medicalHistory.currentMedications && medicineDetails?.interactions) {
      const interactionMatch = authState.medicalHistory.currentMedications.some(medication => 
        medicineDetails.interactions.some(interaction => 
          interaction.toLowerCase().includes(medication.toLowerCase())
        )
      );
      
      if (interactionMatch) {
        warnings.push('This medicine may interact with your current medications.');
        isSafe = false;
      }
    }
    
    // Check for age-specific warnings
    if (authState.user?.age && medicineDetails?.ageWarnings) {
      const age = parseInt(authState.user.age);
      
      if ((age < 18 && medicineDetails.ageWarnings.toLowerCase().includes('children')) || 
          (age > 65 && medicineDetails.ageWarnings.toLowerCase().includes('elderly'))) {
        warnings.push('This medicine may require special dosage adjustments for your age group.');
        // Not necessarily unsafe, but requires caution
        if (warnings.length === 1) isSafe = true;
      }
    }
    
    return { safe: isSafe, warnings };
  };
  
  const value = {
    ...authState,
    register,
    login,
    logout,
    updateProfile,
    updateMedicalHistory,
    checkMedicineSafety
  };
  
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}