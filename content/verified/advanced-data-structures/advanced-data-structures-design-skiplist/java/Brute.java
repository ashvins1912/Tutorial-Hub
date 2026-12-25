import java.io.*;
import java.util.*;

public class Brute {
    static class Skiplist {
        List<Integer> a = new ArrayList<>();
        boolean search(int target) { return a.contains(target); }
        void add(int num) { a.add(num); }
        boolean erase(int num) { return a.remove(Integer.valueOf(num)); }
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
            Skiplist obj = new Skiplist();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "add": { obj.add(Integer.parseInt(t[1])); res.add("null"); break; }
                case "search": { res.add(String.valueOf(obj.search(Integer.parseInt(t[1])))); break; }
                case "erase": { res.add(String.valueOf(obj.erase(Integer.parseInt(t[1])))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
