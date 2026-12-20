
import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Session } from '../types/tutoring';

type Props = {
  session: Session;
  onPress: (session: Session) => void;
};

function SessionCard({ session, onPress }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.category}>{session.category}</Text>
      <Text style={styles.subject}>{session.subject}</Text>
      <Text style={styles.tutor}>Tutor: {session.tutor}</Text>

      <View style={styles.divider} />

      <Text style={styles.detail}>Date: {session.schedule}</Text>
      <Text style={styles.detail}>Time: {session.time}</Text>
      <Text style={styles.detail}>Room: {session.room}</Text>

      <Pressable
        style={styles.button}
        onPress={() => onPress(session)}
      >
        <Text style={styles.buttonText}>View Session</Text>
      </Pressable>
    </View>
  );
}

export default React.memo(SessionCard);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 17,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E9ECF2',
  },
  category: {
    color: '#2457C5',
    fontWeight: 'bold',
    fontSize: 12,
    marginBottom: 10,
  },
  subject: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#202B45',
    marginBottom: 5,
  },
  tutor: {
    color: '#777777',
    fontSize: 13,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginVertical: 13,
  },
  detail: {
    color: '#555555',
    fontSize: 13,
    marginBottom: 7,
  },
  button: {
    backgroundColor: '#2457C5',
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
