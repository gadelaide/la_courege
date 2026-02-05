import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Modal,
  Platform,
  TextInput,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { API_BASE_URL } from '../../config';
import { useTheme } from '../../context/ThemeContext';
import { TopSpacer } from '../../components/GenericComponents';
import CategoryCard from '../../components/CategoryCard';
import DocumentCard from '../../components/DocumentCard';
import CategoryModal from '../../components/CategoryModal';
import SearchBar from '../../components/SearchBar';
import BackToHomeButton from '../../components/BackToHomeButton';
import { useUserId } from '../../utils/hooks';
import FAB from '../../components/FAB';
import { getDocumentsStyles, getStoragePopoverStyles } from '../../style/documents.style';
import { useAlert } from '../../context/AlertProvider';

export default function DocumentsScreen() {
  const { theme } = useTheme();
  const styles = useMemo(() => getDocumentsStyles(theme), [theme]);
  const popoverStyles = useMemo(() => getStoragePopoverStyles(theme), [theme]);
  const userId = useUserId();
  const { showAlert } = useAlert();
  const [categories, setCategories] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [filteredDocuments, setFilteredDocuments] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null); // null = "Toutes"
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  // Modals
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [documentMenuVisible, setDocumentMenuVisible] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [newDocumentName, setNewDocumentName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [moveModalVisible, setMoveModalVisible] = useState(false);
  const [targetCategory, setTargetCategory] = useState(null);

  // Storage
  const [storageInfo, setStorageInfo] = useState({ used: 0, max: 0 });
  const [storagePopoverVisible, setStoragePopoverVisible] = useState(false);

  // Charger les catégories
  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/documents/categories`);
      const data = await response.json();

      if (data.success) {
        setCategories(data.data || []);
      } else {
        setError(data.message || 'Erreur lors de la récupération des catégories.');
      }
    } catch (e) {
      console.error('Erreur API Get Categories:', e);
      setError('Impossible de se connecter au serveur.');
    }
  }, []);



  // Charger les infos de stockage
  const fetchStorageInfo = useCallback(async () => {
    if (!userId) return;

    try {
      const response = await fetch(`${API_BASE_URL}/documents/storage?user_id=${userId}`);

      const data = await response.json();

      if (data.success) {
        setStorageInfo(data.data);
      } else {
        console.log("Erreur Storage:", data.message);
      }
    } catch (e) {
      console.error('Erreur API Storage:', e);
    }
  }, [userId]);

  // Charger les documents
  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError('');
    fetchStorageInfo(); // Update storage when fetching documents
    try {
      const response = await fetch(`${API_BASE_URL}/documents/documents`);
      const data = await response.json();

      if (data.success) {
        setDocuments(data.data || []);
      } else {
        setError(data.message || 'Erreur lors de la récupération des documents.');
      }
    } catch (e) {
      console.error('Erreur API Get Documents:', e);
      setError('Impossible de se connecter au serveur.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchStorageInfo]);

  // Charger les données au focus
  useFocusEffect(
    useCallback(() => {
      setStoragePopoverVisible(false);
      fetchCategories();
      fetchDocuments();
      return () => { };
    }, [fetchCategories, fetchDocuments])
  );

  // Filtrer les documents par catégorie et par recherche
  useEffect(() => {
    let filtered = documents;

    // Filtrer par catégorie
    if (selectedCategory !== null) {
      filtered = filtered.filter(doc => doc.category_id === selectedCategory);
    }

    // Filtrer par recherche
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(doc =>
        doc.original_filename.toLowerCase().includes(query)
      );
    }

    setFilteredDocuments(filtered);
  }, [selectedCategory, documents, searchQuery]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCategories();
    fetchDocuments();
  }, [fetchCategories, fetchDocuments]);

  // Gestion des catégories
  const handleCreateCategory = () => {
    setEditingCategory(null);
    setCategoryModalVisible(true);
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryModalVisible(true);
  };

  const handleCategoryPress = (category) => {
    // Si c'est "Toutes", pas d'édition possible
    if (category.id === null) {
      setSelectedCategory(category.id);
      return;
    }

    // Sélectionner la catégorie
    setSelectedCategory(category.id);
  };

  const handleCategoryLongPress = (category) => {
    if (category.id === null) return; // Pas d'action sur "Toutes"

    showAlert({
      title: category.name,
      message: 'Que voulez-vous faire ?',
      buttons: [
        {
          text: 'Annuler',
          onPress: () => { },      // juste fermer
          variant: 'cancel',      // optionnel pour styling
        },
        {
          text: 'Modifier',
          onPress: () => handleEditCategory(category),
        },
        {
          text: 'Supprimer',
          variant: 'destructive',
          autoClose: false,
          onPress: () => handleDeleteCategory(category),
        },
      ],
    });
  };

  const handleSaveCategory = async (categoryData) => {
    if (!userId) return;

    const isEditing = !!categoryData.id;
    const endpoint = isEditing
      ? `${API_BASE_URL}/documents/categories/update`
      : `${API_BASE_URL}/documents/categories/add`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...categoryData,
          user_id: userId
        }),
      });

      const data = await response.json();

      if (data.success) {
        fetchCategories();
        setCategoryModalVisible(false); // Fermer le modal après succès
      } else {
        Alert.alert('Erreur', data.message);
      }
    } catch (e) {
      console.error('Erreur Save Category:', e);
      Alert.alert('Erreur', 'Impossible de sauvegarder la catégorie.');
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!userId) return;

    showAlert({
      title: 'Confirmer la suppression',
      message: `Voulez-vous vraiment supprimer la catégorie "${category.name}" ?\n\nNote: Seules les catégories vides peuvent être supprimées.`,
      buttons: [
        {
          text: 'Annuler',
          onPress: () => { },
          variant: 'cancel',
        },
        {
          text: 'Supprimer',
          variant: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(
                `${API_BASE_URL}/documents/categories/delete`,
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ id: category.id, user_id: userId }),
                }
              );

              const data = await response.json();

              if (data.success) {
                fetchCategories();
                if (selectedCategory === category.id) {
                  setSelectedCategory(null);
                }
              } else {
                showAlert({
                  title: 'Erreur',
                  message: data.message,
                  buttons: [{ text: 'OK', onPress: () => { } }],
                });
              }
            } catch (e) {
              console.error('Erreur Delete Category:', e);
              showAlert({
                title: 'Erreur',
                message: 'Impossible de supprimer la catégorie.',
                buttons: [{ text: 'OK', onPress: () => { } }],
              });
            }
          },
        },
      ],
    });
  };

  // Upload de document
  const handleUploadDocument = async () => {
    if (!userId) {
      Alert.alert('Erreur', 'Utilisateur non connecté');
      return;
    }

    if (!selectedCategory) {
      Alert.alert('Information', 'Veuillez d\'abord sélectionner une catégorie');
      return;
    }

    if (storageInfo.max > 0 && storageInfo.used >= storageInfo.max) {

      showAlert({
        title: 'Stockage plein',
        message: "Espace de stockage insuffisant. Veuillez supprimer des fichiers avant d'en ajouter de nouveaux.",
        buttons: [
          {
            text: 'OK',
            onPress: () => { },
            variant: 'cancel', // optionnel, juste pour style
          },
        ],
      });

      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.type === 'cancel' || result.canceled) {
        return;
      }

      const file = result.assets ? result.assets[0] : result;

      setUploading(true);

      // Créer FormData pour l'upload
      const formData = new FormData();
      formData.append('file', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/octet-stream',
      });
      formData.append('category_id', selectedCategory);
      formData.append('user_id', userId);

      const response = await fetch(`${API_BASE_URL}/documents/documents/upload?user_id=${userId}`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const data = await response.json();

      if (data.success) {
        fetchDocuments();
        showAlert({
          title: 'Succès',
          message: 'Document uploadé avec succès',
          buttons: [
            {
              text: 'OK',
              onPress: () => { },
              variant: 'cancel', // juste pour style
            },
          ],
        });
      } else {
        showAlert({
          title: 'Erreur',
          message: data.message,
          buttons: [
            {
              text: 'OK',
              onPress: () => { },
              variant: 'cancel',
            },
          ],
        });
      }
    } catch (e) {
      console.error('Erreur Upload:', e);
      showAlert({
        title: 'Erreur',
        message: 'Impossible d\'uploader le document.',
        buttons: [
          {
            text: 'OK',
            onPress: () => { },
            variant: 'cancel',
          },
        ],
      });
    } finally {
      setUploading(false);
    }
  };

  // Download de document
  const handleDownloadDocument = async (document) => {
    try {
      // 1. Construire l'URL et le chemin local
      const downloadUrl = `${API_BASE_URL}/documents/documents/download?id=${document.id}&user_id=${userId}`;

      // Nettoyer le nom de fichier pour éviter les erreurs de chemin (espaces, caractères spéciaux)
      const cleanFileName = document.original_filename.replace(/[^a-zA-Z0-9._-]/g, '_');
      const fileUri = FileSystem.documentDirectory + cleanFileName;

      // 2. Lancer le téléchargement
      const downloadResumable = FileSystem.createDownloadResumable(
        downloadUrl,
        fileUri,
        {},
        (downloadProgress) => {
          // Optionnel : Vous pouvez gérer une barre de progression ici
          // const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
        }
      );

      const response = await downloadResumable.downloadAsync();

      // 3. Vérifier le status HTTP (Important si le serveur renvoie une erreur 404/500)
      if (response.status !== 200) {
        Alert.alert('Erreur', 'Le téléchargement a échoué coté serveur.');
        // Supprimer le fichier corrompu (qui contient probablement le message d'erreur JSON)
        await FileSystem.deleteAsync(fileUri, { idempotent: true });
        return;
      }

      // 4. Ouvrir le dialogue de partage / sauvegarde
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(response.uri, {
          UTI: 'public.item', // Aide iOS à comprendre le type de fichier
          mimeType: document.mime_type || 'application/octet-stream', // Aide Android
          dialogTitle: `Sauvegarder ${document.original_filename}`
        });
      } else {
        Alert.alert('Succès', `Fichier téléchargé dans : ${response.uri}`);
      }

    } catch (e) {
      console.error('Erreur Download:', e);
      Alert.alert('Erreur', 'Impossible de télécharger le document.');
    }
  };

  // Menu document
  const handleOpenDocumentMenu = (document) => {
    setSelectedDocument(document);
    setDocumentMenuVisible(true);
  };

  const handleCloseDocumentMenu = () => {
    setDocumentMenuVisible(false);
    setSelectedDocument(null);
  };

  const handleRenameDocument = () => {
    if (!selectedDocument) return;
    setNewDocumentName(selectedDocument.original_filename);
    setDocumentMenuVisible(false); // Just close menu, keep selectedDocument
    setRenameModalVisible(true);
  };

  const handleConfirmRename = async () => {
    if (!selectedDocument || !userId || !newDocumentName.trim()) return;

    try {
      const response = await fetch(`${API_BASE_URL}/documents/documents/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedDocument.id,
          original_filename: newDocumentName.trim(),
          user_id: userId
        }),
      });

      const data = await response.json();

      if (data.success) {
        fetchDocuments();
        setRenameModalVisible(false);
        setSelectedDocument(null);
      } else {
        Alert.alert('Erreur', data.message);
      }
    } catch (e) {
      console.error('Erreur Rename:', e);
      Alert.alert('Erreur', 'Impossible de renommer le document.');
    }
  };

  const handleMoveDocument = () => {
    if (!selectedDocument) return;
    setTargetCategory(selectedDocument.category_id);
    setDocumentMenuVisible(false); // Just close menu, keep selectedDocument
    setMoveModalVisible(true);
  };

  const handleConfirmMove = async () => {
    if (!selectedDocument || !userId || !targetCategory) return;

    try {
      const response = await fetch(`${API_BASE_URL}/documents/documents/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedDocument.id,
          category_id: targetCategory,
          user_id: userId
        }),
      });

      const data = await response.json();

      if (data.success) {
        fetchDocuments();
        setMoveModalVisible(false);
        setSelectedDocument(null);
      } else {
        Alert.alert('Erreur', data.message);
      }
    } catch (e) {
      console.error('Erreur Move:', e);
      Alert.alert('Erreur', 'Impossible de déplacer le document.');
    }
  };

  const handleDeleteDocument = async () => {
    if (!selectedDocument || !userId) return;

    Alert.alert(
      'Confirmer la suppression',
      `Voulez-vous vraiment supprimer "${selectedDocument.original_filename}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${API_BASE_URL}/documents/documents/delete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  id: selectedDocument.id,
                  user_id: userId
                }),
              });

              const data = await response.json();

              if (data.success) {
                fetchDocuments();
              } else {
                Alert.alert('Erreur', data.message);
              }
            } catch (e) {
              console.error('Erreur Delete:', e);
              Alert.alert('Erreur', 'Impossible de supprimer le document.');
            } finally {
              handleCloseDocumentMenu();
            }
          },
        },
      ]
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity onPress={onRefresh} style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TopSpacer />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <BackToHomeButton />
          <Text style={styles.title}>Documents</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
          <View>
            <TouchableOpacity onPress={() => setStoragePopoverVisible(!storagePopoverVisible)}>
              <FontAwesome name="info-circle" size={24} color={theme.info || '#3498db'} />
            </TouchableOpacity>
            {storagePopoverVisible && (
              <View style={popoverStyles.container}>
                <View style={popoverStyles.arrow} />
                <Text style={popoverStyles.title}>Stockage utilisé</Text>
                <View style={popoverStyles.progressBarContainer}>
                  <View style={{
                    height: '100%',
                    width: `${Math.min((storageInfo.used / storageInfo.max) * 100, 100)}%`,
                    backgroundColor: (storageInfo.used / storageInfo.max) > 0.9 ? theme.error : theme.primary
                  }} />
                </View>
                <Text style={popoverStyles.stats}>
                  {formatFileSize(storageInfo.used)} / {formatFileSize(storageInfo.max)}
                </Text>
              </View>
            )}
          </View>
          <TouchableOpacity onPress={handleCreateCategory}>
            <FontAwesome name="plus-circle" size={24} color={theme.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Catégories horizontales */}
      <View style={styles.categoriesSection}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ id: null, name: 'Toutes', icon: 'th-list', color: theme.primary, document_count: documents.length }, ...categories]}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <CategoryCard
              category={item}
              isSelected={selectedCategory === item.id}
              onPress={() => handleCategoryPress(item)}
              onLongPress={() => handleCategoryLongPress(item)}
            />
          )}
          contentContainerStyle={styles.categoriesList}
        />
      </View>

      {/* Barre de recherche */}
      <SearchBar
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Rechercher un document..."
        onClear={() => setSearchQuery('')}
      />

      {/* Documents */}
      <FlatList
        data={filteredDocuments}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <DocumentCard
            document={item}
            onPress={() => handleOpenDocumentMenu(item)}
          />
        )}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.text} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <FontAwesome name="folder-open-o" size={64} color={theme.textTertiary} />
            <Text style={styles.emptyListText}>Aucun document dans cette catégorie</Text>
          </View>
        }
        contentContainerStyle={styles.listContentContainer}
      />

      {/* Overlay to close popover when clicking outside */}
      {storagePopoverVisible && (
        <TouchableOpacity
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 5, // Higher than List (0) but lower than Header (10)
            backgroundColor: 'transparent'
          }}
          onPress={() => setStoragePopoverVisible(false)}
          activeOpacity={1}
        />
      )}

      {/* FAB Upload */}
      {
        selectedCategory && (
          <TouchableOpacity
            style={styles.fab}
            onPress={handleUploadDocument}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <FontAwesome name="upload" size={24} color="#fff" />
            )}
          </TouchableOpacity>
        )
      }

      {/* Modal Catégorie */}
      <CategoryModal
        visible={categoryModalVisible}
        onClose={() => setCategoryModalVisible(false)}
        onSave={handleSaveCategory}
        initialCategory={editingCategory}
      />

      {/* Modal Menu Document */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={documentMenuVisible}
        onRequestClose={handleCloseDocumentMenu}
      >
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={handleCloseDocumentMenu}>
          {selectedDocument && (
            <View style={styles.menuContainer}>
              <TouchableOpacity style={styles.menuItem} onPress={() => {
                handleCloseDocumentMenu();
                handleDownloadDocument(selectedDocument);
              }}>
                <FontAwesome name="download" size={18} color={theme.text} />
                <Text style={styles.menuItemText}>Télécharger</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={handleRenameDocument}>
                <FontAwesome name="edit" size={18} color={theme.text} />
                <Text style={styles.menuItemText}>Renommer</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={handleMoveDocument}>
                <FontAwesome name="exchange" size={18} color={theme.text} />
                <Text style={styles.menuItemText}>Déplacer</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={handleDeleteDocument}>
                <FontAwesome name="trash" size={18} color={theme.error} />
                <Text style={[styles.menuItemText, styles.deleteText]}>Supprimer</Text>
              </TouchableOpacity>
            </View>
          )}
        </TouchableOpacity>
      </Modal>

      {/* Modal Renommer Document */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={renameModalVisible}
        onRequestClose={() => setRenameModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setRenameModalVisible(false)}
        >
          <View style={styles.renameModalContainer} onStartShouldSetResponder={() => true}>
            <Text style={styles.renameModalTitle}>Renommer le document</Text>
            <TextInput
              style={styles.renameInput}
              value={newDocumentName}
              onChangeText={setNewDocumentName}
              placeholder="Nom du fichier"
              placeholderTextColor={theme.textTertiary}
              autoFocus
            />
            <View style={styles.renameButtonContainer}>
              <TouchableOpacity
                style={[styles.renameButton, styles.renameCancelButton]}
                onPress={() => setRenameModalVisible(false)}
              >
                <Text style={styles.renameCancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.renameButton, styles.renameSaveButton, { backgroundColor: theme.primary }]}
                onPress={handleConfirmRename}
              >
                <Text style={styles.renameSaveButtonText}>Renommer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Modal Deplacer Document */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={moveModalVisible}
        onRequestClose={() => setMoveModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMoveModalVisible(false)}
        >
          <View style={styles.renameModalContainer} onStartShouldSetResponder={() => true}>
            <Text style={styles.renameModalTitle}>Déplacer le document</Text>

            <FlatList
              data={categories}
              keyExtractor={(item) => item.id.toString()}
              style={{ maxHeight: 300, width: '100%', marginBottom: 20 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={{
                    padding: 15,
                    borderBottomWidth: 1,
                    borderBottomColor: theme.border,
                    backgroundColor: targetCategory === item.id ? theme.highlight : 'transparent',
                    flexDirection: 'row',
                    alignItems: 'center'
                  }}
                  onPress={() => setTargetCategory(item.id)}
                >
                  <FontAwesome name={item.icon || 'folder'} size={20} color={item.color || theme.text} style={{ marginRight: 10 }} />
                  <Text style={{ color: theme.text, fontSize: 16 }}>{item.name}</Text>
                  {targetCategory === item.id && (
                    <FontAwesome name="check" size={16} color={theme.primary} style={{ marginLeft: 'auto' }} />
                  )}
                </TouchableOpacity>
              )}
            />

            <View style={styles.renameButtonContainer}>
              <TouchableOpacity
                style={[styles.renameButton, styles.renameCancelButton]}
                onPress={() => setMoveModalVisible(false)}
              >
                <Text style={styles.renameCancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.renameButton, styles.renameSaveButton, { backgroundColor: theme.primary }]}
                onPress={handleConfirmMove}
              >
                <Text style={styles.renameSaveButtonText}>Déplacer</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </View >

  );
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
