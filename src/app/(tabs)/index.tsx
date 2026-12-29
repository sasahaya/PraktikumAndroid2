import { FlatList, StyleSheet, View } from "react-native";

import Card from "../../../components/Card";
const dataCard = require("../../../assets/dataCard.json");

export default function Index() {
  return (
    <View style={styles.container}>
      <FlatList
        data={dataCard.posts}
        renderItem={({ item, index }) => (
          <Card
            id={item.id}
            sumberGambar={item.sumberGambar}
            judul={item.judul}
            keterangan={item.keterangan}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    flex: 1,
  },
  panel: {
    backgroundColor: "#25292e",
    padding: 24,
    borderRadius: 16,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  textContainer: {
    flex: 1,
  },
  text: {
    color: "#fff",
    fontSize: 20,
  },
  textWhite: {
    fontSize: 20,
    color: "#fff",
    marginBottom: 4,
  },
  textWhiteKecil: {
    fontSize: 12,
    color: "#ccc",
  },
  image: {
    width: 110,
    height: 75,
    marginRight: 16,
  },
});
