// original.js
import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";

export default function Original() {
  const [personajes, setPersonajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [correcto, setCorrecto] = useState(null);
  const [opciones, setOpciones] = useState([]);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [disabled, setDisabled] = useState(false);
  const timeoutRef = useRef(null);

  // 🔹 Cargar personajes de varias páginas
  useEffect(() => {
    const fetchPersonajes = async () => {
      setLoading(true);
      try {
        let todos = [];
        for (let i = 1; i <= 5; i++) {
          const res = await fetch(
            `https://api.potterdb.com/v1/characters?page[number]=${i}`
          );
          const json = await res.json();
          todos = todos.concat(json.data || []);
        }

        const filtrados = todos.filter((item) => {
          const a = item.attributes || {};
          return a.image && a.name;
        });

        setPersonajes(filtrados.slice(0, 200));
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPersonajes();
    return () => clearTimeout(timeoutRef.current);
  }, []);

  // 🔹 Crear un reto nuevo
  useEffect(() => {
    if (personajes.length > 0) crearReto();
  }, [personajes]);

  const crearReto = () => {
    setFeedback("");
    setDisabled(false);
    const correctoIdx = Math.floor(Math.random() * personajes.length);
    const personajeCorrecto = personajes[correctoIdx].attributes;

    const opcionesTemp = [personajes[correctoIdx]];
    while (opcionesTemp.length < 3) {
      const rnd = personajes[Math.floor(Math.random() * personajes.length)];
      if (!opcionesTemp.includes(rnd) && rnd.attributes?.name) {
        opcionesTemp.push(rnd);
      }
    }

    opcionesTemp.sort(() => Math.random() - 0.5);
    setCorrecto(personajeCorrecto);
    setOpciones(opcionesTemp.map((p) => p.attributes));
  };

  const seleccionar = (op) => {
    if (disabled) return;
    setDisabled(true);

    if (op.name === correcto.name) {
      setScore((s) => s + 1);
      setFeedback("✅ ¡Correcto!");
    } else {
      setFeedback(`❌ Era ${correcto.name}`);
    }

    timeoutRef.current = setTimeout(() => crearReto(), 1000);
  };

  const reiniciar = () => {
    setScore(0);
    crearReto();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Cargando personajes...</Text>
      </View>
    );
  }

  if (!correcto) {
    return (
      <View style={styles.center}>
        <Text>No hay personajes disponibles.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🔮 Adivina el Personaje</Text>
      <Text style={styles.score}>Puntos: {score}</Text>

      <Image
        source={{ uri: correcto.image }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.options}>
        {opciones.map((op, i) => (
          <TouchableOpacity
            key={i}
            style={[styles.optionButton, disabled && styles.optionDisabled]}
            onPress={() => seleccionar(op)}
            disabled={disabled}
          >
            <Text style={styles.optionText}>{op.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.feedback}>{feedback}</Text>

      <TouchableOpacity style={styles.restartBtn} onPress={reiniciar}>
        <Text style={styles.restartText}>Reiniciar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: "#f8f4ff", alignItems: "center" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "bold", color: "#6A0DAD", marginBottom: 8 },
  score: { fontSize: 16, marginBottom: 10 },
  image: { width: 220, height: 220, borderRadius: 12, marginVertical: 10 },
  options: { width: "100%", marginTop: 10 },
  optionButton: {
    backgroundColor: "#cdb4db",
    padding: 12,
    borderRadius: 10,
    marginVertical: 6,
    alignItems: "center",
  },
  optionDisabled: { opacity: 0.6 },
  optionText: { fontWeight: "bold", color: "#2b0b3a" },
  feedback: { textAlign: "center", marginVertical: 10, fontSize: 16 },
  restartBtn: {
    backgroundColor: "#7b2cbf",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  restartText: { color: "#fff", fontWeight: "bold" },
});
