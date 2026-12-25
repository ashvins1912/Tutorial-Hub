import java.io.*;
import java.util.*;

public class Optimal {
    static class UndergroundSystem {
        Map<Integer, String> activeSt = new HashMap<>();
        Map<Integer, Integer> activeT = new HashMap<>();
        Map<String, long[]> stats = new HashMap<>();
        void checkIn(int id, String st, int t) { activeSt.put(id, st); activeT.put(id, t); }
        void checkOut(int id, String st, int t) {
            if (activeSt.containsKey(id)) {
                String k = activeSt.remove(id) + "->" + st;
                long dt = t - activeT.remove(id);
                long[] s = stats.computeIfAbsent(k, x -> new long[2]);
                s[0] += dt; s[1] += 1;
            }
        }
        int getAverageTimeInt(String a, String b) {
            long[] s = stats.get(a + "->" + b);
            return s == null ? -1 : (int) (s[0] / s[1]);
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
            UndergroundSystem obj = new UndergroundSystem();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "checkIn": { obj.checkIn(Integer.parseInt(t[1]), t[2], Integer.parseInt(t[3])); res.add("null"); break; }
                case "checkOut": { obj.checkOut(Integer.parseInt(t[1]), t[2], Integer.parseInt(t[3])); res.add("null"); break; }
                case "getAverageTimeInt": { res.add(String.valueOf(obj.getAverageTimeInt(t[1], t[2]))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
