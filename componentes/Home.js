// home.js
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";

export default function Home() {
  const [personajes, setPersonajes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const obtenerPersonajes = async () => {
      try {
        let todos = [];
        // 🔹 Traer varias páginas para tener buena variedad
        for (let i = 1; i <= 5; i++) {
          const res = await fetch(
            `https://api.potterdb.com/v1/characters?page[number]=${i}`
          );
          const data = await res.json();
          todos = todos.concat(data.data || []);
        }

        // 🔹 Filtrar solo los que tienen nombre e imagen
        const filtrados = todos.filter(
          (p) => p.attributes?.image && p.attributes?.name
        );

        // 🔹 Limitar a 30 personajes
        setPersonajes(filtrados.slice(0, 30));
      } catch (err) {
        console.error("Error:", err);
        setError("No se pudieron cargar los personajes.");
      } finally {
        setLoading(false);
      }
    };

    obtenerPersonajes();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#7b2cbf" />
        <Text style={styles.textoCarga}>Cargando personajes mágicos...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: "red" }}>{error}</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.titulo}>✨ Personajes del Mundo Mágico</Text>

      <View style={styles.grid}>
        {personajes.map((p, i) => {
          const datos = p.attributes;
          return (
            <View key={i} style={styles.card}>
              <Image
                source={{ uri: datos.image }}
                style={styles.imagen}
                resizeMode="cover"
              />
              <Text style={styles.nombre}>{datos.name}</Text>

              <Text style={styles.info}>
                🏠 Casa:{" "}
                {datos.house ? traducirCasa(datos.house) : "Desconocida"}
              </Text>
              <Text style={styles.info}>
                🎭 Actor: {datos.actor || "No disponible"}
              </Text>
              <Text style={styles.info}>
                🧬 Especie:{" "}
                {datos.species ? traducirEspecie(datos.species) : "Desconocida"}
              </Text>

              {datos.patronus && (
                <Text style={styles.info}>✨ Patronus: {datos.patronus}</Text>
              )}
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

// 🔹 Funciones auxiliares para traducir al español
const traducirCasa = (casa) => {
  const casas = {
    Gryffindor: "Gryffindor 🦁",
    Slytherin: "Slytherin 🐍",
    Hufflepuff: "Hufflepuff 🦡",
    Ravenclaw: "Ravenclaw 🦅",
  };
  return casas[casa] || casa;
};

const traducirEspecie = (especie) => {
  const especies = {
    human: "Humano",
    ghost: "Fantasma",
    werewolf: "Hombre lobo",
    goblin: "Duende",
    giant: "Gigante",
    elf: "Elfo",
  };
  return especies[especie.toLowerCase()] || especie;
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#f8f4ff",
    alignItems: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  textoCarga: {
    marginTop: 10,
    fontSize: 16,
    color: "#4b0082",
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#6A0DAD",
    marginBottom: 15,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 12,
    margin: 10,
    width: 160,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  imagen: {
    width: 120,
    height: 120,
    borderRadius: 12,
  },
  nombre: {
    fontSize: 16,
    fontWeight: "bold",
    marginTop: 8,
    color: "#41104b",
    textAlign: "center",
  },
  info: {
    fontSize: 13,
    color: "#4a148c",
    textAlign: "center",
  },
});
