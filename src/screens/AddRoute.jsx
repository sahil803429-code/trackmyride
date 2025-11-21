import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Icon from 'react-native-vector-icons/Ionicons';
 import { collection, addDoc } from "firebase/firestore";
import { db } from "../configuration/firebase";

const AddRoute = ({ navigation }) => {
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [duration, setDuration] = useState("");
  const [distance, setDistance] = useState("");
  const [fare, setFare] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    // Validate inputs
    if (!name || !from || !to || !fare) {
      Alert.alert("Error", "Please fill in all required fields (Name, From, To, Fare)!");
      return;
    }

    setLoading(true);
    
    try {
      console.log("Attempting to save route...");
      console.log("Firebase db:", db);
      
      const routeData = {
        name: name.trim(),
        from: from.trim(),
        to: to.trim(),
        duration: duration.trim() || "30 min",
        distance: distance.trim() || "10 km",
        fare: fare.trim(),
        createdAt: new Date().toISOString(),
      };
      
      console.log("Route data:", routeData);
      
      const docRef = await addDoc(collection(db, "routes"), routeData);
      
      console.log("Route saved with ID:", docRef.id);
      
      Alert.alert(
        "Success", 
        "Route added successfully!", 
        [
          {
            text: "OK",
            onPress: () => {
              // Clear form
              setName("");
              setFrom("");
              setTo("");
              setDuration("");
              setDistance("");
              setFare("");
              // Go back
              navigation.goBack();
            },
          },
        ]
      );
    } catch (error) {
      console.error("Error adding route:", error);
      console.error("Error code:", error.code);
      console.error("Error message:", error.message);
      
      let errorMessage = "Something went wrong while adding the route.";
      
      if (error.code === 'permission-denied') {
        errorMessage = "Permission denied. Please check Firestore security rules.";
      } else if (error.code === 'unavailable') {
        errorMessage = "Network error. Please check your internet connection.";
      }
      
      Alert.alert("Error", errorMessage + "\n\nDetails: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add New Route</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Route Name *</Text>
            <View style={styles.inputContainer}>
              <Icon name="bus-outline" size={20} color="#666" style={styles.icon} />
              <TextInput
                placeholder="e.g., Route 4 - Ponda to Margao"
                value={name}
                onChangeText={setName}
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>From (Starting Point) *</Text>
            <View style={styles.inputContainer}>
              <Icon name="location" size={20} color="#28a745" style={styles.icon} />
              <TextInput
                placeholder="e.g., Ponda"
                value={from}
                onChangeText={setFrom}
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>To (Destination) *</Text>
            <View style={styles.inputContainer}>
              <Icon name="location" size={20} color="#dc3545" style={styles.icon} />
              <TextInput
                placeholder="e.g., Margao"
                value={to}
                onChangeText={setTo}
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>Duration</Text>
              <View style={styles.inputContainer}>
                <Icon name="time-outline" size={20} color="#666" style={styles.icon} />
                <TextInput
                  placeholder="e.g., 30 min"
                  value={duration}
                  onChangeText={setDuration}
                  style={styles.input}
                />
              </View>
            </View>

            <View style={[styles.inputGroup, styles.halfWidth]}>
              <Text style={styles.label}>Distance</Text>
              <View style={styles.inputContainer}>
                <Icon name="navigate-outline" size={20} color="#666" style={styles.icon} />
                <TextInput
                  placeholder="e.g., 15 km"
                  value={distance}
                  onChangeText={setDistance}
                  style={styles.input}
                />
              </View>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Fare (₹) *</Text>
            <View style={styles.inputContainer}>
              <Icon name="cash-outline" size={20} color="#666" style={styles.icon} />
              <TextInput
                placeholder="e.g., 20"
                value={fare}
                onChangeText={setFare}
                keyboardType="numeric"
                style={styles.input}
              />
            </View>
          </View>

          <Text style={styles.requiredNote}>* Required fields</Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.button, styles.cancelButton]} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.saveButton, loading && styles.disabledButton]} 
          onPress={handleSave}
          disabled={loading}
        >
          <Icon name="checkmark-circle" size={20} color="#fff" />
          <Text style={styles.saveButtonText}>
            {loading ? "Saving..." : "Save Route"}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#4A90E2",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 15,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  placeholder: {
    width: 34,
  },
  content: {
    flex: 1,
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    paddingHorizontal: 15,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: "#333",
  },
  row: {
    flexDirection: "row",
    gap: 15,
  },
  halfWidth: {
    flex: 1,
  },
  requiredNote: {
    fontSize: 12,
    color: "#999",
    marginTop: 10,
    fontStyle: "italic",
  },
  footer: {
    flexDirection: "row",
    padding: 15,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    gap: 10,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
  },
  cancelButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  cancelButtonText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#4A90E2",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  disabledButton: {
    opacity: 0.5,
  },
});

export default AddRoute;