import java.io.*;
import java.util.*;

public class Brute {
    static class AllOne {
        int tick = 0;
        Map<String, Integer> cnt = new HashMap<>(), ord = new HashMap<>();
        void inc(String k) { cnt.merge(k, 1, Integer::sum); ord.put(k, ++tick); }
        void dec(String k) {
            if (!cnt.containsKey(k)) return;
            int c = cnt.get(k) - 1;
            if (c == 0) { cnt.remove(k); ord.remove(k); }
            else { cnt.put(k, c); ord.put(k, ++tick); }
        }
        String getMaxKey() {
            if (cnt.isEmpty()) return "_";
            String best = null; int bv = -1, bo = Integer.MAX_VALUE;
            for (Map.Entry<String, Integer> e : cnt.entrySet()) {
                int v = e.getValue(), o = ord.get(e.getKey());
                if (v > bv || (v == bv && o < bo)) { bv = v; bo = o; best = e.getKey(); }
            }
            return best;
        }
        String getMinKey() {
            if (cnt.isEmpty()) return "_";
            String best = null; int bv = Integer.MAX_VALUE, bo = Integer.MAX_VALUE;
            for (Map.Entry<String, Integer> e : cnt.entrySet()) {
                int v = e.getValue(), o = ord.get(e.getKey());
                if (v < bv || (v == bv && o < bo)) { bv = v; bo = o; best = e.getKey(); }
            }
            return best;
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
            AllOne obj = new AllOne();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "inc": { obj.inc(t[1]); res.add("null"); break; }
                case "dec": { obj.dec(t[1]); res.add("null"); break; }
                case "getMaxKey": { res.add(obj.getMaxKey()); break; }
                case "getMinKey": { res.add(obj.getMinKey()); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
