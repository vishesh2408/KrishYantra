import React, { useState, useEffect, useContext } from 'react';
import { 
    View, 
    Text, 
    TouchableOpacity, 
    Modal, 
    StyleSheet, 
    TextInput, 
    ScrollView, 
    ActivityIndicator,
    Alert,
    Image,
    Platform
} from 'react-native';
import { 
    Upload, 
    CheckCircle, 
    Clock, 
    AlertCircle, 
    X, 
    ShieldCheck, 
    FileText,
    LogOut
} from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import ThemeContext from '../context/ThemeContext';
import AuthContext from '../features/auth/context/AuthContext';
import agronomistService from '../services/agronomistService';

const JoinAgronomistModal = ({ isOpen, onClose }) => {
    console.log('JoinAgronomistModal Render, isOpen:', isOpen);
    const { colors, isDark } = useContext(ThemeContext);
    const { user, logout } = useContext(AuthContext);
    const [formData, setFormData] = useState({
        qualification: '',
        experience: '',
    });
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [status, setStatus] = useState(null); // 'idle', 'pending', 'approved', 'rejected'

    useEffect(() => {
        if (isOpen) {
            checkStatus();
        }
    }, [isOpen]);

    const checkStatus = async () => {
        setInitialLoading(true);
        try {
            const res = await agronomistService.getVerificationStatus();
            if (res.data.success && res.data.data) {
                setStatus(res.data.data.verificationStatus);
            } else {
                setStatus('idle');
            }
        } catch (err) {
            console.error("Status check error", err);
            setStatus('idle');
        } finally {
            setInitialLoading(false);
        }
    };

    const handleFilePick = async () => {
        const result = await launchImageLibrary({
            mediaType: 'photo',
            quality: 1,
        });

        if (result.assets && result.assets.length > 0) {
            const pickedFile = result.assets[0];
            setFile({
                uri: pickedFile.uri,
                type: pickedFile.type,
                name: pickedFile.fileName || `proof_${Date.now()}.jpg`,
            });
        }
    };

    const handleSubmit = async () => {
        if (!formData.qualification || !formData.experience) {
            setError("Please fill all professional details");
            return;
        }
        if (!file) {
            setError("Please upload a proof document");
            return;
        }

        setError(null);
        setLoading(true);

        try {
            const data = new FormData();
            data.append('qualification', formData.qualification);
            data.append('experience', formData.experience);
            data.append('proofDocument', {
                uri: Platform.OS === 'android' ? file.uri : file.uri.replace('file://', ''),
                type: file.type,
                name: file.name,
            });

            await agronomistService.submitApplication(data);
            setSuccess(true);
            setStatus('pending');
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to submit application');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const renderContent = () => {
        if (initialLoading) {
            return (
                <View style={[styles.centerContent, { padding: 40 }]}>
                    <ActivityIndicator size="large" color="#059669" />
                </View>
            );
        }

        if (status === 'pending' || success) {
            return (
                <View style={styles.statusView}>
                    <View style={[styles.statusIconBox, { backgroundColor: isDark ? 'rgba(234, 179, 8, 0.1)' : '#FEF9C3' }]}>
                        <Clock size={48} color="#EAB308" />
                    </View>
                    <Text style={[styles.statusTitle, { color: colors.text }]}>Application Pending</Text>
                    <Text style={[styles.statusDesc, { color: colors.textSecondary }]}>
                        Your application has been submitted and is currently under review. 
                        Once approved, you will be able to access the Agronomist dashboard.
                    </Text>
                </View>
            );
        }

        if (status === 'approved') {
            return (
                <View style={styles.statusView}>
                    <View style={[styles.statusIconBox, { backgroundColor: isDark ? 'rgba(16, 185, 129, 0.1)' : '#ECFDF5' }]}>
                        <CheckCircle size={48} color="#10B981" />
                    </View>
                    <Text style={[styles.statusTitle, { color: colors.text }]}>Verified Agronomist</Text>
                    <Text style={[styles.statusDesc, { color: colors.textSecondary }]}>
                        You are a verified Agronomist. Please log out and back in to access your dashboard.
                    </Text>
                    <TouchableOpacity 
                        style={[styles.logoutActionButton, { backgroundColor: '#EF4444' }]} 
                        onPress={logout}
                    >
                        <LogOut size={20} color="#FFF" />
                        <Text style={styles.logoutActionText}>Log Out Now</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        return (
            <View style={styles.formContainer}>
                {error && (
                    <View style={styles.errorBanner}>
                        <AlertCircle size={16} color="#DC2626" />
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                )}

                <View style={[styles.infoBanner, { backgroundColor: isDark ? 'rgba(59, 130, 246, 0.1)' : '#EFF6FF' }]}>
                    <Text style={[styles.infoText, { color: colors.primary }]}>
                        Using account: <Text style={{ fontWeight: 'bold' }}>{user?.email}</Text>
                    </Text>
                </View>

                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Highest Qualification</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                        placeholder="e.g. BSc Agriculture"
                        placeholderTextColor={colors.textSecondary + '80'}
                        value={formData.qualification}
                        onChangeText={(val) => setFormData({ ...formData, qualification: val })}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Years of Experience</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.inputBg, color: colors.text, borderColor: colors.border }]}
                        placeholder="e.g. 5 Years"
                        placeholderTextColor={colors.textSecondary + '80'}
                        value={formData.experience}
                        onChangeText={(val) => setFormData({ ...formData, experience: val })}
                    />
                </View>

                <View style={styles.inputGroup}>
                    <Text style={[styles.label, { color: colors.textSecondary }]}>Proof Document (ID/Certificate)</Text>
                    <TouchableOpacity 
                        style={[styles.uploadBox, { borderColor: colors.border, backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : '#F8FAFC' }]}
                        onPress={handleFilePick}
                    >
                        <Upload size={32} color={colors.textSecondary} />
                        <Text style={[styles.uploadTitle, { color: colors.textSecondary }]}>
                            {file ? file.name : "Tap to upload file"}
                        </Text>
                        <Text style={styles.uploadFormat}>PNG, JPG, PDF up to 5MB</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity 
                    style={[styles.submitButton, { backgroundColor: '#059669' }]} 
                    disabled={loading}
                    onPress={handleSubmit}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.submitButtonText}>Submit Application</Text>
                    )}
                </TouchableOpacity>
            </View>
        );
    };

    if (!isOpen) return null;

    return (
        <View style={[StyleSheet.absoluteFill, { zIndex: 9999 }]}>
            <View style={styles.overlay}>
                <View style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
                    <TouchableOpacity style={[styles.closeX, { backgroundColor: isDark ? '#1E293B' : '#F1F5F9' }]} onPress={onClose}>
                        <X size={20} color={colors.textSecondary} />
                    </TouchableOpacity>

                    <View style={[styles.header, { backgroundColor: '#059669' }]}>
                        <View style={styles.headerTitleRow}>
                            <ShieldCheck size={28} color="#A7F3D0" />
                            <Text style={styles.headerTitle}>Join as Agronomist</Text>
                        </View>
                        <Text style={styles.headerSubtitle}>Upgrade your account to access Agronomist features.</Text>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {renderContent()}
                    </ScrollView>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        width: '100%',
        maxWidth: 500,
        borderRadius: 24,
        overflow: 'hidden',
        position: 'relative',
        maxHeight: '85%',
        marginTop: 40,
    },
    closeX: {
        position: 'absolute',
        top: 15,
        right: 15,
        zIndex: 50,
        padding: 8,
        borderRadius: 20,
    },
    header: {
        padding: 24,
        paddingTop: 24,
    },
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 8,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFF',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#A7F3D0',
        lineHeight: 20,
    },
    formContainer: {
        padding: 24,
    },
    errorBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: '#FEF2F2',
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
    },
    errorText: {
        color: '#DC2626',
        fontSize: 14,
        fontWeight: '500',
    },
    infoBanner: {
        padding: 12,
        borderRadius: 12,
        marginBottom: 20,
    },
    infoText: {
        fontSize: 14,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    input: {
        height: 50,
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 15,
        borderWidth: 1,
    },
    uploadBox: {
        height: 120,
        borderRadius: 12,
        borderWidth: 2,
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    uploadTitle: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 10,
    },
    uploadFormat: {
        fontSize: 11,
        color: '#94A3B8',
        marginTop: 4,
    },
    submitButton: {
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#059669',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
        marginTop: 10,
    },
    submitButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    statusView: {
        padding: 40,
        alignItems: 'center',
    },
    statusIconBox: {
        width: 80,
        height: 80,
        borderRadius: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    statusTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 12,
        textAlign: 'center',
    },
    statusDesc: {
        fontSize: 15,
        lineHeight: 24,
        textAlign: 'center',
        color: '#64748B',
    },
    logoutActionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 14,
        paddingHorizontal: 24,
        borderRadius: 14,
        marginTop: 32,
    },
    logoutActionText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    centerContent: {
        justifyContent: 'center',
        alignItems: 'center',
    }
});

export default JoinAgronomistModal;
