import java.io.*;
import java.util.*;

public class Brute {
    static class LRUCache {
        int cap;
        ArrayList<Integer> order = new ArrayList<>();
        HashMap<Integer, Integer> data = new HashMap<>();

        LRUCache(int capacity) { cap = capacity; }

        int get(int key) {
            if (!data.containsKey(key)) return -1;
            order.remove(Integer.valueOf(key));
            order.add(key);
            return data.get(key);
        }

        void put(int key, int value) {
            if (data.containsKey(key)) {
                order.remove(Integer.valueOf(key));
            } else if (data.size() == cap) {
                int old = order.remove(0);
                data.remove(old);
            }
            data.put(key, value);
            order.add(key);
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
