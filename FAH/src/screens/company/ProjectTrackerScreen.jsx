import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import { format } from "date-fns";
import MilestoneEditorModal from "./MilestoneEditorModal";
import MilestoneViewerModal from "./MilestoneViewerModal";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../../services/api";
import { LinearGradient } from 'expo-linear-gradient';

export default function ProjectTrackerScreen() {
  const route = useRoute();
  const { project, userRole } = route.params;

  const [milestones, setMilestones] = useState(
    [...project.milestones].sort((a, b) => new Date(a.date) - new Date(b.date))
  );
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [projectTitle, setProjectTitle] = useState(project.title);
  const isReadOnly = userRole === "owner";
  const [viewerVisible, setViewerVisible] = useState(false);

  const saveProjectChanges = async (updatedMilestones, updatedTitle) => {
    try {
      await api.companies.updateProject(project.id, {
        title: updatedTitle,
        milestones: updatedMilestones,
      });
    } catch (error) {
      console.error("Failed to save project changes:", error);
      Alert.alert("Erreur", "Échec de l'enregistrement du projet.");
    }
  };

  const handleMilestoneSave = (updatedMilestone) => {
    const updated = milestones.map((m) =>
      m.id === updatedMilestone.id ? updatedMilestone : m
    );
    setMilestones(updated.sort((a, b) => new Date(a.date) - new Date(b.date)));
    saveProjectChanges(updated, projectTitle);
  };

  const handleMarkDone = (updatedMilestone) => {
    const updated = milestones.map((m) =>
      m.id === updatedMilestone.id ? updatedMilestone : m
    );
    setMilestones(updated);
    saveProjectChanges(updated, projectTitle);
  };

  const handleDelete = (milestone) => {
    const updated = milestones.filter((m) => m.id !== milestone.id);
    setMilestones(updated);
    saveProjectChanges(updated, projectTitle);
  };

  const handleAddMilestone = () => {
    const newMilestone = {
      id: Date.now().toString(),
      title: "",
      comment: "",
      date: format(new Date(), "yyyy-MM-dd"),
      done: false,
    };
    const updated = [...milestones, newMilestone];
    setMilestones(updated.sort((a, b) => new Date(a.date) - new Date(b.date)));
    setSelectedMilestone(newMilestone);
    setModalVisible(true);
    saveProjectChanges(updated, projectTitle);
  };

  const handleTitleBlur = () => {
    setEditingTitle(false);
    if (projectTitle.trim() !== project.title) {
      saveProjectChanges(milestones, projectTitle);
    }
  };

  const renderMilestone = (item, index) => {
    const isLast = index === milestones.length - 1;
    const dateObj = new Date(item.date);
    const day = !isNaN(dateObj) ? format(dateObj, "dd") : "??";
    const month = !isNaN(dateObj) ? format(dateObj, "MMM") : "???";

    const capsuleStyle = item.done ? styles.milestoneCapsuleDone : styles.milestoneCapsulePending;

    return (
        <TouchableOpacity key={item.id} onPress={() => handleEdit(item)} style={styles.milestoneWrapper} >
          <LinearGradient
            colors={item.done ? ['#6fe673ff', '#388E3C'] : ['#efc8adff', '#cb9b6aff']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.milestoneCapsule]}
          >
            <View style={[
              styles.dateCircle,
              item.done && styles.dateCircleDone,
            ]}>
              <Text style={[styles.bubbleDay]}>{day}</Text>
              <Text style={[styles.bubbleMonth]}>{month}</Text>
              {item.done && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={[styles.milestoneText, item.done && styles.doneText]}>
              {item.title}
            </Text>
          </LinearGradient>
          {!isLast && <View style={styles.verticalLine} />}
        </TouchableOpacity>
    );
  };

  const handleEdit = (milestone) => {
    setSelectedMilestone(milestone);
    if (isReadOnly) {
      setViewerVisible(true);
    } else {
      setModalVisible(true);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {editingTitle ? (
        <TextInput
          style={styles.projectTitleInput}
          value={projectTitle}
          onChangeText={setProjectTitle}
          onBlur={handleTitleBlur}
          autoFocus
        />
      ) : (
        <TouchableOpacity onLongPress={() => setEditingTitle(true)}>
          <Text style={styles.projectTitle}>{projectTitle}</Text>
        </TouchableOpacity>
      )}

      <ScrollView contentContainerStyle={styles.listContent}>
        {milestones.map((item, index) => renderMilestone(item, index))}
      </ScrollView>

      <MilestoneViewerModal
        visible={viewerVisible}
        milestone={selectedMilestone}
        onClose={() => setViewerVisible(false)}
      />

      <MilestoneEditorModal
        visible={modalVisible}
        milestone={selectedMilestone}
        onClose={() => setModalVisible(false)}
        onSave={handleMilestoneSave}
        onMarkDone={handleMarkDone}
        onDelete={handleDelete}
        readOnly={isReadOnly}
      />

      {!isReadOnly && (
        <TouchableOpacity style={styles.addButton} onPress={handleAddMilestone}>
          <LinearGradient
            colors={["#c99d81ff", "#834417ff"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.addButtonGradient}
          >
            <Text style={styles.addButtonText}>＋ Ajouter une étape</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF5EC',
    padding: 20,
  },
  projectTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#8B4513',
    textAlign: 'center',
    marginBottom: 30,
  },
  projectTitleInput: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    borderBottomWidth: 1,
    borderColor: '#8B4513',
    paddingVertical: 4,
  },
  listContent: {
    paddingBottom: 100,
  },
  milestoneWrapper: {
    alignItems: 'flex-start',
    marginBottom: 25,
    position: 'relative',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  milestoneCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    width: '90%',
    minHeight: 75,
    
  },
  dateCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFF',
    borderWidth: 2,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  dateCircleDone: {
    borderColor: '#12c018ff',
    borderWidth: 3,
  },
  checkmark: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: '#12c018ff',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  bubbleDay: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  bubbleMonth: {
    fontSize: 12,
    color: '#333',
  },
  doneText: {
    color: '#FFF',
  },
  milestoneText: {
    flex: 1,
    fontSize: 19,
    color: '#333',
    fontWeight: '400',//thickness
    flexWrap: 'wrap',
  },
  verticalLine: {
    position: 'absolute',
    top: 80,
    left: 47,
    width: 5,
    height: 25,
    borderLeftWidth: 4,
    borderLeftColor: '#C4A484',
    borderStyle: 'dotted',
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 70,
    borderRadius: 30,
    overflow: 'hidden',
  },
  addButtonGradient: {
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    bottom: 3,
  },
});
