import java.io.*;
import java.util.*;

public class Brute {
    static String solve(String s) {
        List<Character> chars = new ArrayList<>();
        List<Integer> counts = new ArrayList<>();
        int i = 0;
        while (i < s.length()) {
            int j = i;
            while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
            chars.add(s.charAt(i));
            counts.add(j - i);
            i = j;
        }
        StringBuilder out = new StringBuilder();
        for (int r = 0; r < chars.size(); r++) {
            out.append(chars.get(r));
            if (counts.get(r) > 1) out.append(counts.get(r));
        }
        return out.toString();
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
            String[] f = line.split(";", -1);
            out.append(solve(f[0])).append('\n');
        }
        System.out.print(out);
    }
}
