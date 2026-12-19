import java.io.*;
import java.util.*;

public class Optimal {
    static class LRUCache {
        int cap;
        LinkedHashMap<Integer, Integer> m;

        LRUCache(int capacity) {
            cap = capacity;
            m = new LinkedHashMap<>(16, 0.75f, true);
        }

        int get(int key) {
            if (!m.containsKey(key)) return -1;
            return m.get(key);
        }

        void put(int key, int value) {
            m.put(key, value);
            if (m.size() > cap) {
                int eldest = m.keySet().iterator().next();
                m.remove(eldest);
            }
        }
    }
    

    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            LRUCache obj = new LRUCache(Integer.parseInt(c[0]));
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "get": { res.add(String.valueOf(obj.get(Integer.parseInt(t[1])))); break; }
                case "put": { obj.put(Integer.parseInt(t[1]), Integer.parseInt(t[2])); res.add("null"); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
