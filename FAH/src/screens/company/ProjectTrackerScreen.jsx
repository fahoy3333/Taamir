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
import { useRoute, useNavigation } from "@react-navigation/native";
import { format } from "date-fns";
import MilestoneEditorModal from "./MilestoneEditorModal";
import MilestoneViewerModal from "./MilestoneViewerModal";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../../services/api";

export default function ProjectTrackerScreen() {
  const route = useRoute();
  //const navigation = useNavigation();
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

    return (
      <TouchableOpacity key={item.id} style={styles.milestoneRow} onPress={() => handleEdit(item)}>
        <View style={styles.bubbleWrapper}>
          <View style={[styles.bubble, item.done && styles.doneBubble]}>
            <Text style={[styles.bubbleDay, item.done && styles.doneText]}>{day}</Text>
            <Text style={[styles.bubbleMonth, item.done && styles.doneText]}>{month}</Text>
          </View>
          {!isLast && <View style={styles.verticalLine} />}
        </View>
        <View style={styles.titleBox}>
          <Text style={styles.titleText}>{item.title}</Text>
        </View>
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

      {!isReadOnly ? (
      <TouchableOpacity style={styles.addButton} onPress={handleAddMilestone}>
        <Text style={styles.addButtonText}>＋ Ajouter une étape</Text>
      </TouchableOpacity>)
      : 
      (<View></View>)}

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
    fontSize: 26,
    fontWeight: 'bold',
    color: '#8B4513',
    textAlign: 'center',
    marginBottom: 30,
  },
  projectTitleInput: {
    fontSize: 26,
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
  milestoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  bubbleWrapper: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    marginRight: 15,
    position: 'relative',
  },
  bubble: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: '#aaa',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
    zIndex: 1,
  },
  doneBubble: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  bubbleDay: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  bubbleMonth: {
    fontSize: 14,
    color: '#333',
    right: 1
  },
  doneText: {
    color: '#FFF',
  },
  verticalLine: {
    position: 'absolute',
    top: 70,
    left: 33,
    width: 5,
    height: 40,
    borderLeftWidth: 4,
    borderLeftColor: '#ccc',
    borderStyle: 'dotted',
    zIndex: 0,
  },
  titleBox: {
    flex: 1,
  },
  titleText: {
    fontSize: 18,
    color: '#333',
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 70,
    backgroundColor: '#8B4513',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 5,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    bottom: 2,
    right: 4
  },
});
