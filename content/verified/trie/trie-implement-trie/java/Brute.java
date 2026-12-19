import java.io.*;
import java.util.*;

public class Brute {
    static class Trie {
        List<String> words = new ArrayList<>();

        void insert(String w) { words.add(w); }

        boolean search(String w) { return words.contains(w); }

        boolean startsWith(String p) {
            for (String w : words) if (w.startsWith(p)) return true;
            return false;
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
            Trie obj = new Trie();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "insert": { obj.insert(t[1]); res.add("null"); break; }
                case "search": { res.add(String.valueOf(obj.search(t[1]))); break; }
                case "startsWith": { res.add(String.valueOf(obj.startsWith(t[1]))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
