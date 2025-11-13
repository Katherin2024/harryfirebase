// src/componentes/Perfil.js
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, Image, ActivityIndicator, ScrollView } from 'react-native';
import { auth } from '../firebase/firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

export default function Perfil() {
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState('');
  const [telefono, setTelefono] = useState('');
  const [cargando, setCargando] = useState(true);

  // Datos del personaje mágico
  const [character, setCharacter] = useState(null);

  const uid = auth.currentUser?.uid;

  // 🔹 Obtener los datos del usuario de Firestore
  useEffect(() => {
    if (!uid) return;
    const traerDatos = async () => {
      const docRef = doc(db, 'usuarios', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setNombre(data.nombre || '');
        setFecha(data.fecha || '');
        setTelefono(data.telefono || '');
      } else {
        Alert.alert('Usuario no encontrado');
      }
      setCargando(false);
    };
    traerDatos();
  }, [uid]);

  // 🔹 Obtener un personaje aleatorio de la API de Harry Potter
  useEffect(() => {
    const obtenerPersonaje = async () => {
      try {
        const res = await fetch('https://api.potterdb.com/v1/characters');
        const json = await res.json();
        const personajes = json.data.filter(p => p.attributes.image && p.attributes.name);
        const random = personajes[Math.floor(Math.random() * personajes.length)];
        setCharacter(random.attributes);
      } catch (err) {
        console.error('Error al obtener personaje:', err);
      }
    };
    obtenerPersonaje();
  }, []);

  // 🔹 Actualizar los datos del usuario
  const actualizarDatos = async () => {
    try {
      const docRef = doc(db, 'usuarios', uid);
      await updateDoc(docRef, {
        nombre,
        fecha,
        telefono,
      });
      Alert.alert('Datos actualizados correctamente 🪄');
    } catch (error) {
      console.error(error);
      Alert.alert('Error al actualizar tus datos');
    }
  };

  if (cargando) return <Text style={styles.cargando}>Cargando perfil...</Text>;

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo}>Perfil del Mago o Bruja ✨</Text>

      {/* Personaje mágico representativo */}
      {character ? (
        <View style={styles.card}>
          <Image source={{ uri: character.image }} style={styles.imagen} />
          <Text style={styles.nombreMagico}>{character.name}</Text>
          <Text style={styles.detalleCasa}>
            {character.house ? `Casa: ${character.house}` : 'Casa desconocida'}
          </Text>
        </View>
      ) : (
        <ActivityIndicator size="large" color="#7b2cbf" />
      )}

      <View style={styles.formulario}>
        <Text style={styles.subtitulo}>Información Personal</Text>

        <TextInput
          style={styles.input}
          placeholder="Nombre"
          value={nombre}
          onChangeText={setNombre}
        />

        <TextInput
          style={styles.input}
          placeholder="Fecha de nacimiento (YYYY-MM-DD)"
          value={fecha}
          onChangeText={setFecha}
        />

        <TextInput
          style={styles.input}
          placeholder="Teléfono"
          value={telefono}
          onChangeText={setTelefono}
          keyboardType="phone-pad"
        />

        <Button title="💾 Guardar cambios" onPress={actualizarDatos} color="#7b2cbf" />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#f8f4ff',
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 15,
    color: '#4b0082',
    textAlign: 'center',
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#e8dcff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  imagen: {
    width: 130,
    height: 130,
    borderRadius: 65,
    marginBottom: 10,
  },
  nombreMagico: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3b0066',
  },
  detalleCasa: {
    fontSize: 16,
    color: '#555',
  },
  formulario: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 2, height: 2 },
    shadowRadius: 3,
  },
  subtitulo: {
    fontWeight: 'bold',
    fontSize: 18,
    color: '#4b0082',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbb6ff',
    padding: 10,
    marginBottom: 15,
    borderRadius: 10,
    backgroundColor: '#faf6ff',
  },
  cargando: {
    marginTop: 50,
    textAlign: 'center',
    fontSize: 18,
  },
});
