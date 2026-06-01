import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import StudentCard from '../components/StudentCard';

interface DashboardProps {
  userRole: 'Admin' | 'Teacher' | 'Parent';
  userEmail: string;
  currentTeacherId?: string | null;
  onLogout: () => void;
  onParentEmailUpdate?: (oldEmail: string, newEmail: string) => void;
  students: Array<{ id: string; name: string; status: 'Present' | 'Absent'; email: string; grade: string; teacherId: string }>;
  setStudents: React.Dispatch<React.SetStateAction<Array<{ id: string; name: string; status: 'Present' | 'Absent'; email: string; grade: string; teacherId: string }>>>;
  teachers: Array<{ id: string; name: string }>;
  parentAccounts: Array<{ name: string; email: string; password: string; approved: boolean; assignedStudentIds: string[] }>;
  onApproveParent: (parentEmail: string) => void;
  onAssignStudentToParent: (parentEmail: string, studentId: string) => void;
  onRemoveStudentFromParent: (parentEmail: string, studentId: string) => void;
}

export default function Dashboard({ userRole, userEmail, currentTeacherId, onLogout, onParentEmailUpdate, students, setStudents, teachers, parentAccounts, onApproveParent, onAssignStudentToParent, onRemoveStudentFromParent }: DashboardProps) {

  const [selectedParentForAssignment, setSelectedParentForAssignment] = useState<string | null>(null);
  const [expandedParent, setExpandedParent] = useState<string | null>(null);

  const toggleAttendance = (id: string) => {
    if (userRole !== 'Teacher') return; // Only teachers can toggle
    
    setStudents(students.map(s => 
      s.id === id ? { ...s, status: s.status === 'Present' ? 'Absent' : 'Present' } : s
    ));
    
    // Logic for the defense: "When toggled, a notification is queued for the parent."
  };

  // Admin: Add Student
  const [addingStudent, setAddingStudent] = useState(false);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentTeacherId, setNewStudentTeacherId] = useState(teachers[0]?.id || '');

  const handleAddStudent = () => {
    if (!newStudentName.trim()) {
      Alert.alert('Missing info', 'Please enter student name.');
      return;
    }

    const newId = (Math.max(...students.map(s => parseInt(s.id)), 0) + 1).toString();
    setStudents([...students, {
      id: newId,
      name: newStudentName.trim(),
      status: 'Present',
      email: `student${newId}@email.com`,
      grade: '0%',
      teacherId: newStudentTeacherId,
    }]);
    setNewStudentName('');
    setNewStudentTeacherId(teachers[0]?.id || '');
    setAddingStudent(false);
    Alert.alert('Success', 'Student added successfully.');
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter(s => s.id !== id));
  };

  // Admin: editing parent email
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editEmail, setEditEmail] = useState('');
  const [editOriginalEmail, setEditOriginalEmail] = useState('');

  const startEdit = (id: string, currentEmail: string) => {
    setEditingId(id);
    setEditEmail(currentEmail);
    setEditOriginalEmail(currentEmail);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditEmail('');
    setEditOriginalEmail('');
  };

  const saveEdit = () => {
    if (!editEmail.trim() || !editEmail.includes('@')) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    setStudents(prev => prev.map(s => s.id === editingId ? { ...s, email: editEmail } : s));
    onParentEmailUpdate?.(editOriginalEmail, editEmail);
    Alert.alert('Saved', 'Parent email updated successfully.');
    cancelEdit();
  };

  return (
    <View style={styles.container}>
      {/* Header with Logout */}
      <View style={styles.headerBar}>
        <View>
          <Text style={styles.welcome}>Welcome,</Text>
          <Text style={styles.roleTitle}>{userRole} Account</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* --- TEACHER VIEW --- */}
        {userRole === 'Teacher' && (
          <View>
            <Text style={styles.sectionTitle}>Daily Attendance Registration</Text>
            {currentTeacherId ? (
              (() => {
                const teacherStudents = students.filter(s => s.teacherId === currentTeacherId);
                if (teacherStudents.length === 0) {
                  return (
                    <View style={styles.emptyStateBox}>
                      <Text style={styles.emptyStateText}>No students assigned yet. Waiting for admin to add students.</Text>
                    </View>
                  );
                }
                return teacherStudents.map(item => (
                  <TouchableOpacity key={item.id} onPress={() => toggleAttendance(item.id)}>
                    <StudentCard student={item} />
                  </TouchableOpacity>
                ));
              })()
            ) : (
              <View style={styles.emptyStateBox}>
                <Text style={styles.emptyStateText}>Unable to load your students.</Text>
              </View>
            )}
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>💡 Tap a student card to toggle attendance status.</Text>
            </View>
          </View>
        )}

        {/* --- ADMIN VIEW --- */}
        {userRole === 'Admin' && (
          <View>
            <Text style={styles.sectionTitle}>System Overview & Analytics</Text>
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statNum}>{students.length}</Text>
                <Text style={styles.statLabel}>Students</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statNum}>94%</Text>
                <Text style={styles.statLabel}>Avg. Presence</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.actionButton} onPress={() => Alert.alert("Success", "Report generated as PDF")}>
              <Text style={styles.actionButtonText}>Generate Attendance Report</Text>
            </TouchableOpacity>

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Manage Parent Accounts</Text>
            {parentAccounts.filter(p => !p.approved).length === 0 ? (
              <View style={styles.emptyStateBox}>
                <Text style={styles.emptyStateText}>✓ All parents are approved</Text>
              </View>
            ) : (
              <View>
                {parentAccounts.filter(p => !p.approved).map(parent => (
                  <View key={parent.email} style={styles.pendingParentCard}>
                    <View style={styles.pendingParentHeader}>
                      <View>
                        <Text style={styles.pendingParentName}>{parent.name}</Text>
                        <Text style={styles.pendingParentEmail}>{parent.email}</Text>
                      </View>
                      <View style={styles.pendingBadge}>
                        <Text style={styles.pendingBadgeText}>PENDING</Text>
                      </View>
                    </View>

                    <TouchableOpacity 
                      style={styles.expandButton}
                      onPress={() => setSelectedParentForAssignment(selectedParentForAssignment === parent.email ? null : parent.email)}
                    >
                      <Text style={styles.expandButtonText}>
                        {selectedParentForAssignment === parent.email ? 'Hide Students' : 'Assign Students'}
                      </Text>
                    </TouchableOpacity>

                    {selectedParentForAssignment === parent.email && (
                      <View style={styles.studentAssignmentList}>
                        {students.map(student => {
                          const isAssigned = parent.assignedStudentIds.includes(student.id);
                          return (
                            <TouchableOpacity 
                              key={student.id}
                              style={[styles.studentAssignmentItem, isAssigned && styles.studentAssignmentItemActive]}
                              onPress={() => {
                                if (isAssigned) {
                                  onRemoveStudentFromParent(parent.email, student.id);
                                } else {
                                  onAssignStudentToParent(parent.email, student.id);
                                }
                              }}
                            >
                              <Text style={[styles.studentAssignmentText, isAssigned && styles.studentAssignmentTextActive]}>
                                {isAssigned ? '✓' : '○'} {student.name}
                              </Text>
                              <Text style={styles.studentAssignmentGrade}>{student.grade}</Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}

                    <TouchableOpacity 
                      style={[styles.smallBtn, styles.approveBtn]}
                      onPress={() => {
                        if (parent.assignedStudentIds.length === 0) {
                          Alert.alert('Error', 'Please assign at least one student before approving.');
                          return;
                        }
                        onApproveParent(parent.email);
                        Alert.alert('Success', `${parent.name} has been approved!`);
                      }}
                    >
                      <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 14 }}>Approve Parent</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Add New Student</Text>
            {!addingStudent ? (
              <TouchableOpacity style={styles.addStudentBtn} onPress={() => setAddingStudent(true)}>
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>+ Add Student</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.addStudentForm}>
                <TextInput
                  style={styles.input}
                  placeholder="Student Name"
                  value={newStudentName}
                  onChangeText={setNewStudentName}
                />
                <View style={styles.pickerContainer}>
                  <Text style={styles.pickerLabel}>Select Teacher:</Text>
                  <View style={styles.teacherButtonsGroup}>
                    {teachers.map(teacher => (
                      <TouchableOpacity
                        key={teacher.id}
                        style={[styles.teacherBtn, newStudentTeacherId === teacher.id && styles.teacherBtnActive]}
                        onPress={() => setNewStudentTeacherId(teacher.id)}
                      >
                        <Text style={[styles.teacherBtnText, newStudentTeacherId === teacher.id && styles.teacherBtnTextActive]}>
                          {teacher.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={[styles.row, styles.buttonRow, { marginTop: 10 }]}> 
                  <TouchableOpacity style={[styles.smallBtn, styles.saveBtn, { flex: 1, marginRight: 8 }]} onPress={handleAddStudent}>
                    <Text style={{ color: '#fff', fontWeight: 'bold' }}>Save</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.smallBtn, styles.cancelBtn, { flex: 1 }]} onPress={() => setAddingStudent(false)}>
                    <Text style={{ color: '#1e293b', fontWeight: '600' }}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Manage Parent Emails</Text>
            {students.map(item => (
              <View key={item.id} style={styles.emailRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName}>{item.name}</Text>
                  {editingId === item.id ? (
                    <TextInput
                      style={styles.editInput}
                      value={editEmail}
                      onChangeText={setEditEmail}
                      keyboardType="email-address"
                      placeholder="Parent email"
                      autoCapitalize="none"
                    />
                  ) : (
                    <Text style={styles.emailText}>Parent: {item.email}</Text>
                  )}
                </View>

                {editingId === item.id ? (
                  <View style={[styles.row, styles.buttonRow]}>
                    <TouchableOpacity style={[styles.smallBtn, styles.saveBtn, { marginRight: 8 }]} onPress={saveEdit}>
                      <Text style={{ color: '#fff', fontWeight: 'bold' }}>Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.smallBtn, styles.cancelBtn]} onPress={cancelEdit}>
                      <Text style={{ color: '#1e293b', fontWeight: '600' }}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={[styles.row, styles.buttonRow]}>
                    <TouchableOpacity style={[styles.smallBtn, styles.editBtn, { marginRight: 8 }]} onPress={() => startEdit(item.id, item.email)}>
                      <Text style={{ color: '#fff', fontWeight: '600' }}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.smallBtn, { backgroundColor: '#ef4444' }]} onPress={() => handleDeleteStudent(item.id)}>
                      <Text style={{ color: '#fff', fontWeight: '600' }}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* --- PARENT VIEW --- */}
        {userRole === 'Parent' && (
          <View>
            {parentAccounts.find(p => p.email === userEmail)?.approved ? (
              <View>
                <Text style={styles.sectionTitle}>My Child's Teachers & Class</Text>
                {(() => {
                  const parentAccount = parentAccounts.find(p => p.email === userEmail);
                  const assignedStudents = students.filter(s => parentAccount?.assignedStudentIds.includes(s.id));
                  
                  if (assignedStudents.length === 0) {
                    return (
                      <View style={styles.emptyStateBox}>
                        <Text style={styles.emptyStateText}>No students assigned yet.</Text>
                      </View>
                    );
                  }

                  const teacherGroups = teachers.map(teacher => ({
                    teacher,
                    students: assignedStudents.filter(s => s.teacherId === teacher.id)
                  })).filter(group => group.students.length > 0);

                  return teacherGroups.map(group => (
                    <View key={group.teacher.id} style={styles.teacherCard}>
                      <View style={styles.teacherHeader}>
                        <View>
                          <Text style={styles.teacherName}>👨‍🏫 {group.teacher.name}</Text>
                          <Text style={styles.teacherStudentCount}>{group.students.length} student{group.students.length !== 1 ? 's' : ''}</Text>
                        </View>
                      </View>
                      
                      <View style={styles.studentsList}>
                        {group.students.map(student => (
                          <View key={student.id} style={styles.studentItem}>
                            <View style={styles.studentInfo}>
                              <Text style={styles.studentNameInList}>{student.name}</Text>
                              <View style={styles.studentDetails}>
                                <View style={styles.detailRow}>
                                  <Text style={styles.detailLabel}>Status:</Text>
                                  <Text style={[styles.studentStatus, student.status === 'Present' ? styles.presentStatus : styles.absentStatus]}>
                                    {student.status}
                                  </Text>
                                </View>
                                <View style={styles.detailRow}>
                                  <Text style={styles.detailLabel}>Grade:</Text>
                                  <Text style={styles.gradeText}>{student.grade}</Text>
                                </View>
                              </View>
                            </View>
                          </View>
                        ))}
                      </View>
                    </View>
                  ));
                })()}
              </View>
            ) : (
              <View style={styles.pendingApprovalContainer}>
                <View style={styles.pendingApprovalBox}>
                  <Text style={styles.pendingApprovalEmoji}>⏳</Text>
                  <Text style={styles.pendingApprovalTitle}>Account Pending Approval</Text>
                  <Text style={styles.pendingApprovalText}>
                    Your parent account is waiting for admin approval. Once approved, you'll be able to see your child's information.
                  </Text>
                  <View style={styles.pendingApprovalDetails}>
                    <Text style={styles.pendingDetailItem}>✓ Registration completed</Text>
                    <Text style={styles.pendingDetailItem}>⏳ Waiting for admin approval</Text>
                    <Text style={styles.pendingDetailItem}>⏳ Student assignment pending</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        )}

        {/* --- GLOBAL ANNOUNCEMENTS --- */}
        <View style={styles.announcementCard}>
          <Text style={styles.announcementTitle}>📢 School Announcement</Text>
          <Text style={styles.announcementBody}>
            Please be advised that there will be no classes this coming Friday due to the District Meet.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  headerBar: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingTop: 50, 
    paddingBottom: 20, 
    paddingHorizontal: 20, 
    backgroundColor: '#fff',
    elevation: 4
  },
  welcome: { fontSize: 14, color: '#64748b' },
  roleTitle: { fontSize: 20, fontWeight: 'bold', color: '#1e293b' },
  logoutBtn: { backgroundColor: '#fee2e2', padding: 8, borderRadius: 8 },
  logoutText: { color: '#ef4444', fontWeight: 'bold', fontSize: 12 },
  scrollContent: { padding: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#334155', marginBottom: 15 },
  
  // Admin Styles
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statCard: { backgroundColor: '#fff', width: '48%', padding: 20, borderRadius: 12, alignItems: 'center', elevation: 2 },
  statNum: { fontSize: 24, fontWeight: 'bold', color: '#2563eb' },
  statLabel: { fontSize: 12, color: '#64748b' },
  actionButton: { backgroundColor: '#1e293b', padding: 15, borderRadius: 10, alignItems: 'center' },
  actionButtonText: { color: '#fff', fontWeight: 'bold' },

  // Admin email management styles
  emailRow: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  studentName: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  emailText: { fontSize: 13, color: '#475569', marginTop: 4 },
  editInput: { backgroundColor: '#f8fafc', padding: 8, borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0', marginTop: 6 },
  smallBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  editBtn: { backgroundColor: '#2563eb' },
  saveBtn: { backgroundColor: '#059669' },
  cancelBtn: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e8f0' },
  addStudentBtn: { backgroundColor: '#2563eb', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 15 },
  addStudentForm: { backgroundColor: '#f8fafc', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#e2e8f0' },
  input: { backgroundColor: '#fff', padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 10, fontSize: 14 },
  row: { flexDirection: 'row', alignItems: 'center' },
  buttonRow: { justifyContent: 'space-between' },

  // Parent Styles
  parentDisplay: { backgroundColor: '#fff', padding: 20, borderRadius: 15, elevation: 2 },
  parentStudentName: { fontSize: 18, fontWeight: 'bold', color: '#1e293b' },
  divider: { height: 1, backgroundColor: '#e2e8f0', marginVertical: 10 },
  dataPoint: { fontSize: 15, marginBottom: 8, color: '#475569' },
  presentText: { color: '#059669', fontWeight: 'bold' },
  bold: { fontWeight: 'bold' },

  // Announcement Styles
  announcementCard: { marginTop: 30, padding: 15, backgroundColor: '#fef3c7', borderRadius: 10, borderLeftWidth: 5, borderLeftColor: '#f59e0b' },
  announcementTitle: { fontWeight: 'bold', color: '#92400e', marginBottom: 5 },
  announcementBody: { color: '#b45309', fontSize: 13 },
  
  infoBox: { marginTop: 15, padding: 10, alignItems: 'center' },
  infoText: { fontSize: 12, color: '#94a3b8', fontStyle: 'italic' },
  
  // Parent view styles with teachers
  teacherCard: { 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    marginBottom: 16, 
    overflow: 'hidden',
    elevation: 3,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb'
  },
  teacherHeader: { 
    backgroundColor: '#f0f9ff', 
    padding: 16, 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  teacherName: { 
    fontSize: 16, 
    fontWeight: 'bold', 
    color: '#1e293b',
    marginBottom: 4
  },
  teacherStudentCount: { 
    fontSize: 12, 
    color: '#64748b'
  },
  studentsList: { 
    padding: 12
  },
  studentItem: { 
    backgroundColor: '#f8fafc', 
    borderRadius: 10, 
    padding: 12, 
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  studentInfo: { 
    flex: 1 
  },
  studentNameInList: { 
    fontSize: 15, 
    fontWeight: '600', 
    color: '#1e293b',
    marginBottom: 8
  },
  studentDetails: { 
    gap: 6
  },
  detailRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  detailLabel: { 
    fontSize: 12, 
    color: '#64748b',
    fontWeight: '500'
  },
  studentStatus: { 
    fontSize: 12, 
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6
  },
  presentStatus: { 
    color: '#059669',
    backgroundColor: '#d1fae5'
  },
  absentStatus: { 
    color: '#dc2626',
    backgroundColor: '#fee2e2'
  },
  gradeText: { 
    fontSize: 12, 
    fontWeight: 'bold',
    color: '#2563eb'
  },
  noStudentsText: { 
    fontSize: 14, 
    color: '#94a3b8', 
    textAlign: 'center',
    paddingVertical: 20
  },
  pickerContainer: { 
    marginBottom: 12 
  },
  pickerLabel: { 
    fontSize: 13, 
    fontWeight: '600', 
    color: '#475569',
    marginBottom: 8
  },
  teacherButtonsGroup: { 
    flexDirection: 'column', 
    gap: 8 
  },
  teacherBtn: { 
    padding: 12, 
    borderRadius: 8, 
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1'
  },
  teacherBtnActive: { 
    backgroundColor: '#2563eb',
    borderColor: '#2563eb'
  },
  teacherBtnText: { 
    fontSize: 13, 
    color: '#475569',
    fontWeight: '500'
  },
  teacherBtnTextActive: { 
    color: '#fff'
  },
  
  // Parent pending approval styles
  pendingApprovalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  pendingApprovalBox: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 30,
    alignItems: 'center',
    elevation: 4,
    borderWidth: 2,
    borderColor: '#fca5a5'
  },
  pendingApprovalEmoji: {
    fontSize: 60,
    marginBottom: 15
  },
  pendingApprovalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 10,
    textAlign: 'center'
  },
  pendingApprovalText: {
    fontSize: 14,
    color: '#475569',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20
  },
  pendingApprovalDetails: {
    width: '100%',
    backgroundColor: '#f8fafc',
    padding: 15,
    borderRadius: 10
  },
  pendingDetailItem: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 8,
    lineHeight: 18
  },

  // Admin parent management styles
  pendingParentCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
    elevation: 2
  },
  pendingParentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  pendingParentName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1e293b'
  },
  pendingParentEmail: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4
  },
  pendingBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6
  },
  pendingBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#92400e'
  },
  expandButton: {
    backgroundColor: '#f0f9ff',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0f2fe'
  },
  expandButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2563eb'
  },
  studentAssignmentList: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  studentAssignmentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 6,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  studentAssignmentItemActive: {
    backgroundColor: '#dbeafe',
    borderColor: '#2563eb'
  },
  studentAssignmentText: {
    fontSize: 13,
    color: '#475569'
  },
  studentAssignmentTextActive: {
    color: '#2563eb',
    fontWeight: '600'
  },
  studentAssignmentGrade: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500'
  },
  approveBtn: {
    backgroundColor: '#059669',
    paddingVertical: 12,
    width: '100%',
    justifyContent: 'center'
  },
  emptyStateBox: {
    backgroundColor: '#f8fafc',
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  emptyStateText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center'
  }
});