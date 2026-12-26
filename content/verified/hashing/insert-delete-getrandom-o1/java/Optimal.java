import java.io.*;
import java.util.*;

public class Optimal {
    static class RandomizedSet {
        private final List<Integer> vals = new ArrayList<>();
        private final Map<Integer, Integer> pos = new HashMap<>();
        private final Random rng = new Random(42);

        boolean insert(int val) {
            if (pos.containsKey(val)) return false;
            pos.put(val, vals.size());
            vals.add(val);
            return true;
        }

        boolean remove(int val) {
            Integer idx = pos.remove(val);
            if (idx == null) return false;
            int lastIdx = vals.size() - 1;
            int lastVal = vals.remove(lastIdx);
            if (idx < lastIdx) {
                vals.set(idx, lastVal);
                pos.put(lastVal, idx);
            }
            return true;
        }

        Integer getRandom() {
            if (vals.isEmpty()) return null;
            return vals.get(rng.nextInt(vals.size()));
        }
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            RandomizedSet obj = new RandomizedSet();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "insert": res.add(obj.insert(Integer.parseInt(t[1])) ? "true" : "false"); break;
                case "remove": res.add(obj.remove(Integer.parseInt(t[1])) ? "true" : "false"); break;
                case "getRandom": { Integer v = obj.getRandom(); res.add(v == null ? "null" : String.valueOf(v)); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
