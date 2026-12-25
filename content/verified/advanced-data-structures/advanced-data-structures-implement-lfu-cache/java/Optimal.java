import java.io.*;
import java.util.*;

public class Optimal {
    static class LFUCache {
        int cap, minFreq = 0;
        Map<Integer, int[]> kv = new HashMap<>();
        Map<Integer, LinkedHashSet<Integer>> fk = new HashMap<>();
        LFUCache(int capacity) { cap = capacity; }
        int touch(int key, Integer newVal) {
            int[] e = kv.get(key);
            if (newVal != null) e[0] = newVal;
            int f = e[1];
            LinkedHashSet<Integer> s = fk.get(f);
            s.remove(key);
            if (s.isEmpty()) { fk.remove(f); if (minFreq == f) minFreq++; }
            e[1] = f + 1;
            fk.computeIfAbsent(f + 1, k -> new LinkedHashSet<>()).add(key);
            return e[0];
        }
        int get(int key) { return kv.containsKey(key) ? touch(key, null) : -1; }
        void put(int key, int val) {
            if (cap <= 0) return;
            if (kv.containsKey(key)) { touch(key, val); return; }
            if (kv.size() >= cap) {
                LinkedHashSet<Integer> s = fk.get(minFreq);
                int ev = s.iterator().next();
                s.remove(ev);
                if (s.isEmpty()) fk.remove(minFreq);
                kv.remove(ev);
            }
            kv.put(key, new int[]{val, 1});
            fk.computeIfAbsent(1, k -> new LinkedHashSet<>()).add(key);
            minFreq = 1;
        }
    }
    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }
    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            LFUCache obj = new LFUCache(Integer.parseInt(c[0]));
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "put": { obj.put(Integer.parseInt(t[1]), Integer.parseInt(t[2])); res.add("null"); break; }
                case "get": { res.add(String.valueOf(obj.get(Integer.parseInt(t[1])))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
