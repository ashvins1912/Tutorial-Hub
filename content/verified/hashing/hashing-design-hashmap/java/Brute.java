import java.io.*;
import java.util.*;

public class Brute {
    static class MyHashMap {
        List<int[]> items = new ArrayList<>();
        void put(int key, int val) {
            for (int[] p : items) if (p[0] == key) { p[1] = val; return; }
            items.add(new int[]{key, val});
        }
        int get(int key) {
            for (int[] p : items) if (p[0] == key) return p[1];
            return -1;
        }
        void remove(int key) { items.removeIf(p -> p[0] == key); }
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
            MyHashMap obj = new MyHashMap();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "put": { obj.put(Integer.parseInt(t[1]), Integer.parseInt(t[2])); res.add("null"); break; }
                case "get": { res.add(String.valueOf(obj.get(Integer.parseInt(t[1])))); break; }
                case "remove": { obj.remove(Integer.parseInt(t[1])); res.add("null"); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
