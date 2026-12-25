import java.io.*;
import java.util.*;

public class Brute {
    static class LFUCache {
        int cap, tick = 0;
        Map<Integer, int[]> data = new HashMap<>(); // val, freq, tick
        LFUCache(int capacity) { cap = capacity; }
        int get(int key) {
            if (!data.containsKey(key)) return -1;
            int[] e = data.get(key); e[1]++; e[2] = ++tick; return e[0];
        }
        void put(int key, int val) {
            if (cap <= 0) return;
            tick++;
            if (data.containsKey(key)) { int[] e = data.get(key); e[0] = val; e[1]++; e[2] = tick; return; }
            if (data.size() >= cap) {
                int ev = -1; int[] best = null;
                for (Map.Entry<Integer, int[]> en : data.entrySet()) {
                    int[] v = en.getValue();
                    if (best == null || v[1] < best[1] || (v[1] == best[1] && v[2] < best[2])) { best = v; ev = en.getKey(); }
                }
                data.remove(ev);
            }
            data.put(key, new int[]{val, 1, tick});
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
