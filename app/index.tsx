import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DashboardImport from './dashboard';

const Dashboard = (DashboardImport as any)?.default ?? DashboardImport;

export default function AuthScreen() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [role, setRole] = useState<'Admin' | 'Teacher' | 'Parent' | null>(null);
  const [currentUserEmail, setCurrentUserEmail] = useState('');
  const [currentTeacherId, setCurrentTeacherId] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Array<{ name: string; email: string; password: string; role: 'Admin' | 'Teacher' | 'Parent'; teacherId?: string }>>([
    { name: 'Admin User', email: 'admin@example.com', password: 'admin123', role: 'Admin' },
    { name: 'John Teacher', email: 'teacher@example.com', password: 'teacher123', role: 'Teacher', teacherId: '1' }
  ]);
  const [parentAccounts, setParentAccounts] = useState<Array<{ name: string; email: string; password: string; approved: boolean; assignedStudentIds: string[] }>>([]);
  const [teachers, setTeachers] = useState<Array<{ id: string; name: string }>>([
    { id: '1', name: 'Ms. Sarah Johnson' },
    { id: '2', name: 'Mr. Michael Brown' },
    { id: '3', name: 'Mrs. Emily Davis' }
  ]);
  const [students, setStudents] = useState<Array<{ id: string; name: string; status: 'Present' | 'Absent'; email: string; grade: string; teacherId: string }>>([]);
  
  // Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const showUserMessage = (title: string, message: string) => {
    if (Alert && typeof Alert.alert === 'function') {
      Alert.alert(title, message);
    } else {
      console.warn(`${title}: ${message}`);
    }
  };

  const clearForm = () => {
    setName('');
    setEmail('');
    setPassword('');
  };

  const handleAuthAction = (selectedRole: 'Admin' | 'Teacher' | 'Parent') => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      showUserMessage('Missing information', 'Please enter your email and password.');
      return;
    }

    if (isRegistering) {
      if (!name.trim()) {
        showUserMessage('Missing information', 'Please enter your full name to register.');
        return;
      }

      // Handle Parent Registration
      if (selectedRole === 'Parent') {
        const parentExists = parentAccounts.some(acc => acc.email === trimmedEmail);
        if (parentExists) {
          showUserMessage('Account exists', 'This email already has a parent account. Please login instead.');
          return;
        }

        setParentAccounts(prev => [
          ...prev,
          { name: name.trim(), email: trimmedEmail, password: trimmedPassword, approved: false, assignedStudentIds: [] }
        ]);
        showUserMessage('Registration successful', 'Account created! Please wait for admin approval.');
        setIsRegistering(false);
        clearForm();
        return;
      }

      // Handle Admin/Teacher Registration
      const accountExists = accounts.some(
        acc => acc.email === trimmedEmail && acc.role === selectedRole
      );

      if (accountExists) {
        showUserMessage('Account exists', 'This email already has an account for the selected role. Please login instead.');
        return;
      }

      // Create the new account (and teacher record if registering as Teacher)
      if (selectedRole === 'Teacher') {
        // create new teacher id
        const nextTeacherIdNum = teachers.length > 0 ? Math.max(...teachers.map(t => parseInt(t.id))) + 1 : 1;
        const newTeacherId = nextTeacherIdNum.toString();
        const newTeacher = { id: newTeacherId, name: name.trim() };
        setTeachers(prev => [...prev, newTeacher]);

        const newAccount = { name: name.trim(), email: trimmedEmail, password: trimmedPassword, role: selectedRole, teacherId: newTeacherId };
        setAccounts(prev => [...prev, newAccount]);

        // Auto-login teacher and set currentTeacherId
        setRole(selectedRole);
        setCurrentUserEmail(trimmedEmail);
        setCurrentTeacherId(newTeacherId);
        setIsLoggedIn(true);
        clearForm();
        showUserMessage('Registration successful', 'Welcome! Your teacher account has been created.');
        return;
      }

      // Admin registration
      const newAccount = { name: name.trim(), email: trimmedEmail, password: trimmedPassword, role: selectedRole };
      setAccounts(prev => [...prev, newAccount]);
      
      // Auto-login after registration for Admin
      setRole(selectedRole);
      setCurrentUserEmail(trimmedEmail);
      setIsLoggedIn(true);
      clearForm();
      showUserMessage('Registration successful', 'Welcome! Your account has been created.');
      return;
    }

    // Handle Parent Login
    if (selectedRole === 'Parent') {
      const parentAccount = parentAccounts.find(acc => acc.email === trimmedEmail);
      
      if (!parentAccount) {
        showUserMessage('No account found', 'No parent account exists for this email. Please register first.');
        return;
      }

      if (parentAccount.password !== trimmedPassword) {
        showUserMessage('Incorrect password', 'The password you entered is incorrect.');
        return;
      }

      setRole('Parent');
      setCurrentUserEmail(trimmedEmail);
      setIsLoggedIn(true);
      clearForm();
      return;
    }

    // Handle Admin/Teacher Login
    const existingAccount = accounts.find(
      acc => acc.email === trimmedEmail && acc.role === selectedRole
    );

    if (!existingAccount) {
      showUserMessage('No account found', 'No account exists for this email and role. Please register first.');
      return;
    }

    if (existingAccount.password !== trimmedPassword) {
      showUserMessage('Incorrect password', 'The password you entered is incorrect.');
      return;
    }

    setRole(selectedRole);
    setCurrentUserEmail(trimmedEmail);
    if (selectedRole === 'Teacher') {
      setCurrentTeacherId(existingAccount.teacherId || null);
    }
    setIsLoggedIn(true);
    clearForm();
  };

  const handleParentEmailUpdate = (oldEmail: string, newEmail: string) => {
    setAccounts(prev => prev.map(acc =>
      acc.email === oldEmail && acc.role === 'Parent'
        ? { ...acc, email: newEmail }
        : acc
    ));
  };

  const handleApproveParent = (parentEmail: string) => {
    setParentAccounts(prev => prev.map(p => 
      p.email === parentEmail ? { ...p, approved: true } : p
    ));
  };

  const handleAssignStudentToParent = (parentEmail: string, studentId: string) => {
    setParentAccounts(prev => prev.map(p => 
      p.email === parentEmail
        ? { ...p, assignedStudentIds: [...p.assignedStudentIds, studentId] }
        : p
    ));
  };

  const handleRemoveStudentFromParent = (parentEmail: string, studentId: string) => {
    setParentAccounts(prev => prev.map(p => 
      p.email === parentEmail
        ? { ...p, assignedStudentIds: p.assignedStudentIds.filter(id => id !== studentId) }
        : p
    ));
  };

  if (isLoggedIn && role) {
    return <Dashboard 
      userRole={role} 
      userEmail={currentUserEmail}
      currentTeacherId={currentTeacherId}
      onLogout={() => {
        setIsLoggedIn(false);
        setRole(null);
        setCurrentUserEmail('');
        setCurrentTeacherId(null);
      }} 
      onParentEmailUpdate={handleParentEmailUpdate}
      students={students} 
      setStudents={setStudents} 
      teachers={teachers}
      parentAccounts={parentAccounts}
      onApproveParent={handleApproveParent}
      onAssignStudentToParent={handleAssignStudentToParent}
      onRemoveStudentFromParent={handleRemoveStudentFromParent}
    />;
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="always">
        <Text style={styles.logo}>SANS</Text>
        <Text style={styles.title}>{isRegistering ? 'Create New Account' : 'Attendance & Notification System'}</Text>

        <View style={styles.inputContainer}>
          {isRegistering && (
            <TextInput 
              style={styles.input} 
              placeholder="Full Name" 
              value={name} 
              onChangeText={setName}
            />
          )}
          <TextInput 
            style={styles.input} 
            placeholder="Email Address" 
            value={email} 
            onChangeText={setEmail}
            keyboardType="email-address"
          />
          <TextInput 
            style={styles.input} 
            placeholder="Password" 
            secureTextEntry 
            value={password} 
            onChangeText={setPassword}
          />
        </View>

        <Text style={styles.label}>{isRegistering ? 'Register as:' : 'Login as:'}</Text>
        <View style={styles.buttonGroup}>
          <TouchableOpacity 
            style={[styles.authBtn, { backgroundColor: '#1e293b' }]} 
            onPress={() => handleAuthAction('Admin')}
          >
            <Text style={styles.btnText}>{isRegistering ? 'REGISTER AS ADMIN' : 'ADMIN LOGIN'}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.authBtn, { backgroundColor: '#2563eb' }]} 
            onPress={() => handleAuthAction('Teacher')}
          >
            <Text style={styles.btnText}>{isRegistering ? 'REGISTER AS TEACHER' : 'TEACHER LOGIN'}</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.authBtn, { backgroundColor: '#059669' }]} 
            onPress={() => handleAuthAction('Parent')}
          >
            <Text style={styles.btnText}>{isRegistering ? 'REGISTER AS PARENT' : 'PARENT LOGIN'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.toggleLink} 
          onPress={() => {
            setIsRegistering(!isRegistering);
            clearForm();
          }}
        >
          <Text style={styles.toggleText}>
            {isRegistering ? "Already have an account? Login" : "Don't have an account? Register here"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#dce1ea' },
  inner: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 25 },
  logo: { fontSize: 48, fontWeight: 'bold', color: '#2563eb', marginBottom: 5 },
  title: { fontSize: 14, color: '#64748b', marginBottom: 30, textAlign: 'center' },
  inputContainer: { width: '100%', marginBottom: 10 },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0', fontSize: 16 },
  label: { alignSelf: 'flex-start', fontWeight: 'bold', color: '#475569', marginBottom: 10, fontSize: 14 },
  buttonGroup: { width: '100%' },
  authBtn: { padding: 16, borderRadius: 12, alignItems: 'center', elevation: 2, marginBottom: 10 },
  btnText: { color: '#fff', fontWeight: 'bold', letterSpacing: 1, fontSize: 14 },
  toggleLink: { marginTop: 25, padding: 10 },
  toggleText: { color: '#2563eb', fontWeight: '600', fontSize: 14 }
});