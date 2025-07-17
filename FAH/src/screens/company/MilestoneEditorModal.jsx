import { useState, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Platform,
  ScrollView,
  StyleSheet,
  BackHandler,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { format, parseISO, isValid } from "date-fns";

export default function MilestoneEditorModal({
  visible,
  milestone,
  onClose,
  onSave,
  onMarkDone,
  onDelete,
}) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [comment, setComment] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);

  const parsedDate = isValid(parseISO(date)) ? parseISO(date) : new Date();

  useEffect(() => {
    const onBackPress = () => {
      if (visible) {
        onClose();
        return true;
      }
      return false;
    };

    const backHandler = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => backHandler.remove();
  }, [visible]);

  useEffect(() => {
    if (visible && milestone) {
      setTitle(milestone.title || "");
      setDate(milestone.date || format(new Date(), "yyyy-MM-dd"));
      setComment(milestone.comment || "");
    }
  }, [visible, milestone]);

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(format(selectedDate, "yyyy-MM-dd"));
    }
  };

  const handleSave = () => {
    if (title.trim()) {
      const updated = { ...milestone, title, date, comment };
      onSave(updated);
      onClose();
    }
  };

  const handleMarkDone = () => {
    const updated = { ...milestone, done: !milestone.done };
    onMarkDone(updated);
    onClose();
  };

  const handleDelete = () => {
    onDelete(milestone);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.modal}>
          <ScrollView style={{ maxHeight: '85%' }} contentContainerStyle={{ paddingBottom: 20 }}>
            <Text style={styles.modalTitle}>Modifier l'étape</Text>

            <TextInput
              placeholder="Titre de l'étape"
              style={styles.input}
              value={title}
              onChangeText={setTitle}
            />

            <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.input}>
              <Text>
                {isValid(new Date(date))
                  ? format(new Date(date), "dd/MM/yyyy")
                  : "Choisir une date"}
              </Text>
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePicker
                value={parsedDate}
                mode="date"
                display={Platform.OS === "ios" ? "inline" : "calendar"}
                onChange={handleDateChange}
              />
            )}

            <TextInput
              placeholder="Commentaire"
              multiline
              style={[styles.input, { height: 80 }]}
              value={comment}
              onChangeText={setComment}
            />

            <TouchableOpacity style={styles.btn} onPress={handleSave}>
              <Text style={styles.btnText}>Enregistrer</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btn} onPress={handleMarkDone}>
              <Text style={styles.btnText}>
                {milestone?.done ? "Revenir à l'état en attente" : "Marquer comme terminé"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.btn, { backgroundColor: '#FF6B6B' }]} onPress={handleDelete}>
              <Text style={styles.btnText}>Supprimer</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.btn} onPress={onClose}>
              <Text style={styles.btnText}>Annuler</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "90%",
    maxHeight: "90%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    backgroundColor: "#f9f9f9",
  },
  btn: {
    backgroundColor: "#8B4513",
    padding: 10,
    borderRadius: 6,
    marginVertical: 5,
    alignItems: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
